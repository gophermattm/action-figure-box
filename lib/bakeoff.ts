/**
 * Bakeoff core logic.
 * Generates 2 images per candidate (6 total), scores each via GPT-4V,
 * selects the winner, and returns the full BakeoffReport.
 */

import type {
  BakeoffCandidate,
  BakeoffResult,
  BakeoffReport,
  RealismScores,
  ImageModelConfig,
} from "@/types";
import { generateImage } from "@/lib/image-gen";
import { buildPrompt } from "@/prompts/role-extensions";
import { JUDGE_SYSTEM_PROMPT, JUDGE_USER_PROMPT } from "@/prompts/role-extensions";
import { detectAvailableProviders } from "@/lib/image-gen";

// ─── Candidate definitions ────────────────────────────────────────────────────

export function buildCandidates(): BakeoffCandidate[] {
  const providers = detectAvailableProviders();
  const hasFal = providers.includes("fal");
  const hasOpenAI = providers.includes("openai");

  if (hasFal) {
    // Best case: all 3 Flux variants
    return [
      {
        id: "fal-ultra",
        label: "Flux Pro 1.1 Ultra (fal)",
        provider: "fal",
        modelId: "fal-ai/flux-pro/v1.1-ultra",
        promptVariant: "A",
        params: { num_inference_steps: 35, output_format: "jpeg", image_size: "portrait_4_3" },
      },
      {
        id: "fal-schnell",
        label: "Flux Schnell (fal)",
        provider: "fal",
        modelId: "fal-ai/flux/schnell",
        promptVariant: "B",
        params: { num_inference_steps: 4, output_format: "jpeg", image_size: "portrait_4_3" },
      },
      {
        id: "fal-dev",
        label: "Flux Dev (fal)",
        provider: "fal",
        modelId: "fal-ai/flux/dev",
        promptVariant: "C",
        params: {
          num_inference_steps: 28,
          guidance_scale: 3.5,
          output_format: "jpeg",
          image_size: "portrait_4_3",
        },
      },
    ];
  }

  if (hasOpenAI) {
    // Fallback: 3 prompt variants on same OpenAI model
    return [
      {
        id: "openai-gptimage-A",
        label: "gpt-image-1 Prompt Variant A",
        provider: "openai",
        modelId: "gpt-image-1",
        promptVariant: "A",
        params: { quality: "hd", size: "1024x1024" },
      },
      {
        id: "openai-gptimage-B",
        label: "gpt-image-1 Prompt Variant B",
        provider: "openai",
        modelId: "gpt-image-1",
        promptVariant: "B",
        params: { quality: "hd", size: "1024x1024" },
      },
      {
        id: "openai-dalle3-C",
        label: "dall-e-3 Prompt Variant C",
        provider: "openai",
        modelId: "dall-e-3",
        promptVariant: "C",
        params: {},
      },
    ];
  }

  throw new Error(
    "No image providers detected. Set FAL_KEY or OPENAI_API_KEY."
  );
}

// ─── LLM Judge ────────────────────────────────────────────────────────────────

async function judgeImage(imageUrl: string): Promise<{
  scores: RealismScores;
  passed: boolean;
  comments: string;
}> {
  const { default: OpenAI } = await import("openai");
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const response = await client.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: JUDGE_SYSTEM_PROMPT },
      {
        role: "user",
        content: [
          { type: "text", text: JUDGE_USER_PROMPT },
          { type: "image_url", image_url: { url: imageUrl, detail: "high" } },
        ],
      },
    ],
    max_tokens: 400,
    temperature: 0.1,
  });

  const raw = response.choices[0]?.message?.content ?? "{}";

  // Extract JSON from response (may be wrapped in markdown code block)
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error(`Judge returned unparseable response: ${raw}`);

  const parsed = JSON.parse(jsonMatch[0]);

  const scores: RealismScores = {
    photorealism: Number(parsed.photorealism ?? 0),
    packagingAuthenticity: Number(parsed.packagingAuthenticity ?? 0),
    typographyRealism: Number(parsed.typographyRealism ?? 0),
    reflectionRealism: Number(parsed.reflectionRealism ?? 0),
    retailBeliavability: Number(parsed.retailBeliavability ?? 0),
    absenceOfArtifacts: Number(parsed.absenceOfArtifacts ?? 0),
    total:
      Number(parsed.photorealism ?? 0) +
      Number(parsed.packagingAuthenticity ?? 0) +
      Number(parsed.typographyRealism ?? 0) +
      Number(parsed.reflectionRealism ?? 0) +
      Number(parsed.retailBeliavability ?? 0) +
      Number(parsed.absenceOfArtifacts ?? 0),
  };

  return {
    scores,
    passed: scores.total >= 42,
    comments: String(parsed.comments ?? ""),
  };
}

// ─── Run bakeoff for one candidate ───────────────────────────────────────────

async function runCandidate(
  candidate: BakeoffCandidate,
  sampleImageUrl: string,
  runs = 2
): Promise<BakeoffResult[]> {
  const results: BakeoffResult[] = [];

  const config: ImageModelConfig = {
    provider: candidate.provider,
    modelId: candidate.modelId,
    promptVariant: candidate.promptVariant,
    params: candidate.params ?? {},
    selectedAt: new Date().toISOString(),
    bakeoffScore: 0,
  };

  const { prompt, negativePrompt } = buildPrompt({
    name: "DEMO",
    roleId: "founder",
    accessories: [],
    shelfWear: false,
    variant: candidate.promptVariant,
  });

  for (let i = 0; i < runs; i++) {
    console.log(
      `  [${candidate.id}] run ${i + 1}/${runs} — generating…`
    );

    let imageUrl: string;
    let generationMs = 0;

    try {
      const out = await generateImage({
        prompt,
        negativePrompt,
        referenceImageUrl: sampleImageUrl,
        config,
        seed: 42 + i,
      });
      imageUrl = out.imageUrl;
      generationMs = out.generationMs;
    } catch (err) {
      console.error(`  [${candidate.id}] generation failed:`, err);
      results.push({
        candidateId: candidate.id,
        imageUrl: "",
        scores: {
          photorealism: 0,
          packagingAuthenticity: 0,
          typographyRealism: 0,
          reflectionRealism: 0,
          retailBeliavability: 0,
          absenceOfArtifacts: 0,
          total: 0,
        },
        passed: false,
        judgeComments: `Generation failed: ${String(err)}`,
        generationMs,
      });
      continue;
    }

    console.log(`  [${candidate.id}] scoring via LLM judge…`);
    const { scores, passed, comments } = await judgeImage(imageUrl);

    console.log(
      `  [${candidate.id}] score: ${scores.total}/60 — ${passed ? "PASS ✓" : "FAIL ✗"}`
    );
    console.log(`  comments: ${comments}`);

    results.push({
      candidateId: candidate.id,
      imageUrl,
      scores,
      passed,
      judgeComments: comments,
      generationMs,
    });
  }

  return results;
}

// ─── Main bakeoff orchestrator ────────────────────────────────────────────────

export async function runBakeoff(sampleImageUrl: string): Promise<BakeoffReport> {
  console.log("\n╔══════════════════════════════════════╗");
  console.log("║     ACTION FIGURE BOX — BAKEOFF      ║");
  console.log("╚══════════════════════════════════════╝\n");

  const candidates = buildCandidates();
  console.log(`Detected ${candidates.length} candidates:`);
  candidates.forEach((c) => console.log(`  • ${c.label} [${c.promptVariant}]`));
  console.log();

  const allResults: BakeoffResult[] = [];

  for (const candidate of candidates) {
    console.log(`\n▶ Running candidate: ${candidate.label}`);
    const results = await runCandidate(candidate, sampleImageUrl, 2);
    allResults.push(...results);
  }

  // ─── Select winner ────────────────────────────────────────────────────────

  // Average score per candidate
  const scoresByCandidateId: Record<string, number[]> = {};
  for (const r of allResults) {
    if (!scoresByCandidateId[r.candidateId]) {
      scoresByCandidateId[r.candidateId] = [];
    }
    scoresByCandidateId[r.candidateId].push(r.scores.total);
  }

  const avgScores: Record<string, number> = {};
  for (const [cid, scores] of Object.entries(scoresByCandidateId)) {
    avgScores[cid] = scores.reduce((a, b) => a + b, 0) / scores.length;
  }

  const winnerCandidateId = Object.entries(avgScores).sort(
    (a, b) => b[1] - a[1]
  )[0]?.[0];

  const winnerCandidate = candidates.find((c) => c.id === winnerCandidateId)!;
  const winnerScore = avgScores[winnerCandidateId] ?? 0;

  console.log(
    `\n🏆 WINNER: ${winnerCandidate.label} (avg score: ${winnerScore.toFixed(1)}/60)`
  );

  const summary = Object.entries(avgScores)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([cid, avg]) =>
        `  ${cid === winnerCandidateId ? "🏆" : "  "} ${cid}: ${avg.toFixed(1)}/60`
    )
    .join("\n");

  return {
    runAt: new Date().toISOString(),
    winner: winnerCandidate,
    results: allResults,
    summary,
  };
}

// ─── Write winner to config ───────────────────────────────────────────────────

export function buildWinnerConfig(
  winner: BakeoffCandidate,
  score: number
): ImageModelConfig {
  return {
    provider: winner.provider,
    modelId: winner.modelId,
    promptVariant: winner.promptVariant,
    params: winner.params ?? {},
    selectedAt: new Date().toISOString(),
    bakeoffScore: Math.round(score * 10) / 10,
  };
}
