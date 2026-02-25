/**
 * ┌─────────────────────────────────────────────────────────┐
 * │  IMAGE MODEL CONFIGURATION                              │
 * │  Auto-written by: npx tsx tools/run-bakeoff.ts         │
 * │  Edit manually only if you know what you're doing.     │
 * └─────────────────────────────────────────────────────────┘
 *
 * To re-run the bakeoff and update this file:
 *   FAL_KEY=xxx OPENAI_API_KEY=xxx npx tsx tools/run-bakeoff.ts
 */

import type { ImageModelConfig } from "@/types";

export const IMAGE_MODEL_CONFIG: ImageModelConfig = {
  provider: "fal",
  modelId: "fal-ai/flux-pro/v1.1-ultra",
  promptVariant: "A",
  params: {
    num_inference_steps: 35,
    guidance_scale: 3.5,
    output_format: "jpeg",
    enable_safety_checker: true,
    image_size: "portrait_4_3",
  },
  selectedAt: "DEFAULT — run bakeoff to update",
  bakeoffScore: 0,
};

/** Minimum realism score (out of 60) required to show preview. */
export const REALISM_PASS_THRESHOLD = 42;

/** Number of auto-retries on failed realism check before showing error. */
export const MAX_AUTO_RETRIES = 1;
