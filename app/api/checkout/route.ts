import { NextRequest, NextResponse } from "next/server";
import { createCheckoutSession } from "@/lib/stripe";
import { kvGet } from "@/lib/kv";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let jobId: string;
  try {
    const body = await req.json();
    jobId = body.jobId;
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  if (!jobId) {
    return NextResponse.json({ error: "jobId required" }, { status: 400 });
  }

  const job = await kvGet(jobId);
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }
  if (job.status !== "done") {
    return NextResponse.json(
      { error: "Job not yet completed" },
      { status: 409 }
    );
  }
  if (job.paidAt) {
    // Already paid — return a fresh presigned URL instead
    const { getPresignedDownloadUrl } = await import("@/lib/storage");
    const hdUrl = await getPresignedDownloadUrl(`hd/${jobId}.jpg`);
    return NextResponse.json({ alreadyPaid: true, hdUrl });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const { url, sessionId } = await createCheckoutSession({
    jobId,
    previewImageUrl: job.previewUrl ?? "",
    successUrl: `${appUrl}/?jobId=${jobId}&paid=1&session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${appUrl}/?jobId=${jobId}`,
  });

  return NextResponse.json({ checkoutUrl: url, sessionId });
}
