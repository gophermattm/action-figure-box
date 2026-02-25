import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { kvUpdate, kvGet } from "@/lib/kv";
import { getPresignedDownloadUrl } from "@/lib/storage";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return NextResponse.json(
      { error: "Missing stripe signature or secret" },
      { status: 400 }
    );
  }

  const rawBody = await req.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch (err) {
    console.error("[webhook] Signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const jobId = session.metadata?.jobId;

    if (!jobId) {
      console.warn("[webhook] No jobId in metadata");
      return NextResponse.json({ ok: true });
    }

    const job = await kvGet(jobId);
    if (!job) {
      console.warn(`[webhook] Job ${jobId} not found`);
      return NextResponse.json({ ok: true });
    }

    // Mark as paid and store presigned HD URL
    const hdUrl = await getPresignedDownloadUrl(`hd/${jobId}.jpg`);

    await kvUpdate(jobId, {
      paidAt: new Date().toISOString(),
      hdUrl,
    });

    // Optional: send email via Resend
    if (process.env.RESEND_API_KEY && session.customer_email) {
      try {
        const { Resend } = await import("resend");
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.EMAIL_FROM ?? "hello@actionfigurebox.com",
          to: session.customer_email,
          subject: "Your Action Figure is ready! 🎉",
          html: `
            <h2>Your Action Figure Box is ready!</h2>
            <p>Click the link below to download your HD version (valid for 1 hour):</p>
            <a href="${hdUrl}" style="background:#F59E0B;color:#000;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">
              Download HD Figure
            </a>
            <p style="margin-top:24px;color:#666;font-size:12px;">
              If the link expires, visit actionfigurebox.com and enter your order ID: ${jobId}
            </p>
          `,
        });
      } catch (emailErr) {
        console.error("[webhook] Email send failed:", emailErr);
      }
    }

    console.log(`[webhook] Job ${jobId} marked as paid`);
  }

  return NextResponse.json({ ok: true });
}
