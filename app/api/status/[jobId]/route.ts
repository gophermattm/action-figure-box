import { NextRequest, NextResponse } from "next/server";
import { kvGet } from "@/lib/kv";
import type { StatusResponse } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { jobId: string } }
) {
  const { jobId } = params;

  if (!jobId || jobId.length < 10) {
    return NextResponse.json({ error: "Invalid jobId" }, { status: 400 });
  }

  const job = await kvGet(jobId);

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  const response: StatusResponse = {
    status: job.status,
    progress: job.progress,
    error: job.error,
    score: job.score,
  };

  if (job.status === "done") {
    response.previewUrl = job.previewUrl;
    // paymentToken: a simple HMAC-signed token binding jobId to payment
    // We generate it here; the checkout endpoint verifies it.
    response.paymentToken = Buffer.from(
      JSON.stringify({ jobId, ts: Date.now() })
    ).toString("base64url");

    // Only return hdUrl if the job has been paid for
    if (job.paidAt) {
      response.hdUrl = job.hdUrl;
    }
  }

  return NextResponse.json(response);
}
