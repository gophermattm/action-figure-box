/**
 * Image generation abstraction layer.
 * Supports: fal.ai (primary), OpenAI DALL-E 3 (fallback).
 *
 * Returns a URL to the generated image.
 */

import type { ImageModelConfig } from "@/types";

export interface GenerateImageInput {
  prompt: string;
  negativePrompt?: string;
  referenceImageUrl?: string; // selfie URL for face guidance
  config: ImageModelConfig;
  seed?: number;
}

export interface GenerateImageOutput {
  imageUrl: string;
  generationMs: number;
}

// ─── FAL.AI ───────────────────────────────────────────────────────────────────

async function generateWithFal(
  input: GenerateImageInput
): Promise<GenerateImageOutput> {
  const { default: fal } = await import("@fal-ai/client");

  fal.config({ credentials: process.env.FAL_KEY ?? "" });

  const start = Date.now();

  const falInput: Record<string, unknown> = {
    prompt: input.prompt,
    ...input.config.params,
    ...(input.seed != null ? { seed: input.seed } : {}),
  };

  // Models that support negative prompt
  const supportsNegative = [
    "fal-ai/flux-dev",
    "fal-ai/stable-diffusion-xl",
  ].some((m) => input.config.modelId.includes(m));

  if (supportsNegative && input.negativePrompt) {
    falInput.negative_prompt = input.negativePrompt;
  }

  // Models that support reference image (img2img / IP-Adapter)
  const supportsReference = ["fal-ai/flux-pro"].some((m) =>
    input.config.modelId.includes(m)
  );

  if (supportsReference && input.referenceImageUrl) {
    falInput.image_url = input.referenceImageUrl;
    // Moderate conditioning — let prompt dominate layout, face guide figure
    falInput.image_prompt_strength = 0.3;
  }

  const result = await fal.subscribe(input.config.modelId, {
    input: falInput,
    logs: false,
  });

  const generationMs = Date.now() - start;

  // fal result structure: result.data.images[0].url
  const images = (result as { data: { images: { url: string }[] } }).data.images;
  if (!images?.length) throw new Error("fal returned no images");

  return { imageUrl: images[0].url, generationMs };
}

// ─── OPENAI ───────────────────────────────────────────────────────────────────

async function generateWithOpenAI(
  input: GenerateImageInput
): Promise<GenerateImageOutput> {
  const { default: OpenAI } = await import("openai");
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const start = Date.now();

  // Trim prompt to OpenAI limit (~4000 chars for gpt-image-1, 1000 for dall-e-3)
  const maxLen = input.config.modelId.includes("gpt-image") ? 3900 : 990;
  const prompt = input.prompt.slice(0, maxLen);

  const response = await client.images.generate({
    model: input.config.modelId as "dall-e-3" | "gpt-image-1",
    prompt,
    n: 1,
    size: "1024x1024",
    quality: "hd",
    response_format: "url",
  } as Parameters<typeof client.images.generate>[0]);

  const generationMs = Date.now() - start;

  const url = response.data?.[0]?.url;
  if (!url) throw new Error("OpenAI returned no image URL");

  return { imageUrl: url, generationMs };
}

// ─── Router ───────────────────────────────────────────────────────────────────

export async function generateImage(
  input: GenerateImageInput
): Promise<GenerateImageOutput> {
  switch (input.config.provider) {
    case "fal":
      return generateWithFal(input);
    case "openai":
      return generateWithOpenAI(input);
    default:
      throw new Error(`Unsupported provider: ${input.config.provider}`);
  }
}

// ─── Provider detection ───────────────────────────────────────────────────────

export function detectAvailableProviders(): string[] {
  const available: string[] = [];
  if (process.env.FAL_KEY) available.push("fal");
  if (process.env.OPENAI_API_KEY) available.push("openai");
  return available;
}
