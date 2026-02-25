/**
 * Lightweight judge used inline during generation (not full bakeoff).
 * Reuses the same rubric but only scores a single image.
 */

import type { RealismScores } from "@/types";
import { JUDGE_SYSTEM_PROMPT, JUDGE_USER_PROMPT } from "@/prompts/role-extensions";

export async function judgeImageInline(
  imageUrl: string
): Promise<{ scores: RealismScores; passed: boolean; comments: string }> {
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
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Judge returned unparseable response");

  const parsed = JSON.parse(jsonMatch[0]);

  const scores: RealismScores = {
    photorealism: Number(parsed.photorealism ?? 0),
    packagingAuthenticity: Number(parsed.packagingAuthenticity ?? 0),
    typographyRealism: Number(parsed.typographyRealism ?? 0),
    reflectionRealism: Number(parsed.reflectionRealism ?? 0),
    retailBeliavability: Number(parsed.retailBeliavability ?? 0),
    absenceOfArtifacts: Number(parsed.absenceOfArtifacts ?? 0),
    total: 0,
  };
  scores.total = Object.values(scores).reduce(
    (a: number, b) => a + (typeof b === "number" ? b : 0),
    0
  ) as unknown as number;
  // Recalculate properly
  scores.total =
    scores.photorealism +
    scores.packagingAuthenticity +
    scores.typographyRealism +
    scores.reflectionRealism +
    scores.retailBeliavability +
    scores.absenceOfArtifacts;

  return {
    scores,
    passed: scores.total >= 42,
    comments: String(parsed.comments ?? ""),
  };
}
