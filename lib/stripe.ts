import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2024-06-20",
    });
  }
  return _stripe;
}

export const PRICE_AMOUNT = parseInt(
  process.env.STRIPE_PRICE_AMOUNT ?? "699",
  10
);
export const CURRENCY = process.env.STRIPE_CURRENCY ?? "usd";

export interface CreateCheckoutOptions {
  jobId: string;
  previewImageUrl: string;
  successUrl: string;
  cancelUrl: string;
}

export async function createCheckoutSession(
  opts: CreateCheckoutOptions
): Promise<{ url: string; sessionId: string }> {
  const stripe = getStripe();

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: CURRENCY,
          unit_amount: PRICE_AMOUNT,
          product_data: {
            name: "Action Figure Box — HD Download",
            description:
              "Full-resolution blister-pack art + story format. Watermark removed.",
            images: [opts.previewImageUrl].filter(Boolean),
          },
        },
        quantity: 1,
      },
    ],
    metadata: { jobId: opts.jobId },
    success_url: opts.successUrl,
    cancel_url: opts.cancelUrl,
    allow_promotion_codes: true,
  });

  return { url: session.url!, sessionId: session.id };
}
