import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";

import type { GenerateRequest, JobRecord } from "@/types";
import { IMAGE_MODEL_CONFIG, REALISM_PASS_THRESHOLD, MAX_AUTO_RETRIES } from "@/config/imageModel";
import { buildPrompt } from "@/prompts/role-extensions";
import { generateImage } from "@/lib/image-gen";
import { kvSet, kvUpdate } from "@/lib/kv";
import {
  uploadBase64Image,
  storeRemoteImage,
  uploadBuffer,
} from "@/lib/storage";
import { addWatermark, stripMetadata, normalizeForGeneration } from "@/lib/watermark";
import { checkRateLimit } from "@/lib/utils";
import { judgeImageInline } from "@/lib/bakeoff-inline";

export const maxDuration = 120; // Vercel Pro: up to 300s; Free: 60s
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // ─── Rate limit ─────────────────────────────────────────────────────────
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = checkRateLimit(ip, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      { status: 429 }
    );
  }

  // ─── Parse body ──────────────────────────────────────────────────────────
  let body: GenerateRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { imageBase64, role, name, accessories, shelfWear } = body;

  if (!imageBase64 || !role) {
    return NextResponse.json(
      { error: "imageBase64 and role are required" },
      { status: 400 }
    );
  }

  // ─── Create job ──────────────────────────────────────────────────────────
  const jobId = uuidv4();

  const job: JobRecord = {
    id: jobId,
    status: "uploading",
    progress: 5,
    retryCount: 0,
    createdAt: new Date().toISOString(),
  };
  await kvSet(jobId, job);

  // ─── Kick off async pipeline ─────────────────────────────────────────────
  // We return jobId immediately and process in the background.
  // (On Vercel, use waitUntil for proper background execution.)
  const processPromise = processJob(jobId, {
    imageBase64,
    role,
    name: (name ?? "").trim() || "MYSTERY PERSON",
    accessories: accessories ?? [],
    shelfWear: shelfWear ?? false,
  });

  // Vercel Edge / Node: attach to request lifecycle
  if (typeof (req as unknown as { waitUntil?: (p: Promise<unknown>) => void }).waitUntil === "function") {
    (req as unknown as { waitUntil: (p: Promise<unknown>) => void }).waitUntil(processPromise);
  } else {
    // Fire-and-forget in Node.js runtime
    processPromise.catch((err) => {
      console.error(`[generate] Background job ${jobId} failed:`, err);
    });
  }

  return NextResponse.json({ jobId }, { status: 202 });
}

// ─── Background pipeline ─────────────────────────────────────────────────────

async function processJob(
  jobId: string,
  input: {
    imageBase64: string;
    role: string;
    name: string;
    accessories: string[];
    shelfWear: boolean;
  }
) {
  try {
    // 1. Store and normalize selfie
    await kvUpdate(jobId, { status: "uploading", progress: 10 });

    const rawBuffer = Buffer.from(
      input.imageBase64.replace(/^data:image\/\w+;base64,/, ""),
      "base64"
    );
    const normalizedBuffer = await normalizeForGeneration(rawBuffer);
    const cleanedBuffer = await stripMetadata(normalizedBuffer);

    const selfieKey = `selfies/${jobId}.jpg`;
    const { url: selfieUrl } = await uploadBuffer(
      cleanedBuffer,
      selfieKey,
      "image/jpeg"
    );

    // 2. Build prompt
    const { prompt, negativePrompt } = buildPrompt({
      name: input.name,
      roleId: input.role,
      accessories: input.accessories,
      shelfWear: input.shelfWear,
      variant: IMAGE_MODEL_CONFIG.promptVariant,
    });

    // 3. Generate
    await kvUpdate(jobId, { status: "generating", progress: 20 });

    let imageUrl: string;
    let retryCount = 0;
    let score = 0;
    let passed = false;

    for (let attempt = 0; attempt <= MAX_AUTO_RETRIES; attempt++) {
      if (attempt > 0) {
        await kvUpdate(jobId, {
          status: "regenerating",
          progress: 20 + attempt * 10,
          retryCount: attempt,
        });
        console.log(`[generate] ${jobId} retry ${attempt}`);
      }

      await kvUpdate(jobId, { progress: 25 + attempt * 15 });

      const result = await generateImage({
        prompt,
        negativePrompt,
        referenceImageUrl: selfieUrl,
        config: IMAGE_MODEL_CONFIG,
        seed: attempt === 0 ? undefined : Math.floor(Math.random() * 1_000_000),
      });

      imageUrl = result.imageUrl;

      // 4. Score
      await kvUpdate(jobId, { status: "scoring", progress: 70 + attempt * 5 });

      try {
        const judgment = await judgeImageInline(imageUrl);
        score = judgment.scores.total;
        passed = score >= REALISM_PASS_THRESHOLD;
        console.log(
          `[generate] ${jobId} attempt ${attempt + 1} score=${score} passed=${passed}`
        );
      } catch (judgeErr) {
        // If judge fails (no OpenAI key, etc.), pass through anyway
        console.warn("[generate] Judge failed, skipping realism check:", judgeErr);
        passed = true;
        score = -1;
      }

      if (passed) break;
      retryCount = attempt + 1;
    }

    // 5. Store HD version
    await kvUpdate(jobId, { progress: 82 });
    const genImageRes = await fetch(imageUrl!);
    const genBuffer = Buffer.from(await genImageRes.arrayBuffer());

    const hdKey = `hd/${jobId}.jpg`;
    const { url: hdUrl } = await uploadBuffer(genBuffer, hdKey, "image/jpeg");

    // 6. Create watermarked preview
    await kvUpdate(jobId, { progress: 90 });
    const watermarkedBuffer = await addWatermark(genBuffer);
    const previewKey = `previews/${jobId}.jpg`;
    const { url: previewUrl } = await uploadBuffer(
      watermarkedBuffer,
      previewKey,
      "image/jpeg"
    );

    // 7. Done
    await kvUpdate(jobId, {
      status: "done",
      progress: 100,
      previewUrl,
      hdUrl,
      score,
      retryCount,
    });

    console.log(`[generate] ${jobId} complete — score=${score}`);
  } catch (err) {
    console.error(`[generate] ${jobId} error:`, err);
    await kvUpdate(jobId, {
      status: "failed",
      progress: 0,
      error: err instanceof Error ? err.message : "Unknown error",
    }).catch(() => {});
  }
}
