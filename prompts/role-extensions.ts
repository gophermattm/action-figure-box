import { ROLES, getRoleById } from "@/config/roles";
import {
  PROMPT_VARIANTS,
  SHELF_WEAR_OFF,
  SHELF_WEAR_ON,
  type PromptVariant,
} from "./base-packaging";
import {
  NEGATIVE_CONSTRAINTS,
  NEGATIVE_CONSTRAINTS_ULTRA,
} from "./negative-constraints";

interface BuildPromptOptions {
  name: string;
  roleId: string;
  accessories: string[];
  shelfWear: boolean;
  variant: PromptVariant;
}

export function buildPrompt(opts: BuildPromptOptions): {
  prompt: string;
  negativePrompt: string;
} {
  const { name, roleId, accessories, shelfWear, variant } = opts;
  const role = getRoleById(roleId);

  const mergedAccessories =
    accessories.length > 0 ? accessories : role.accessories;

  const accessoriesText = mergedAccessories
    .map((a, i) => `  ${i + 1}. ${a} (in its own mini compartment)`)
    .join("\n");

  const shelfWearText = shelfWear ? SHELF_WEAR_ON : SHELF_WEAR_OFF;

  const base = PROMPT_VARIANTS[variant];

  const prompt = base
    .replace(/\{\{NAME\}\}/g, name || "YOUR NAME")
    .replace(/\{\{ROLE_LABEL\}\}/g, role.label)
    .replace(/\{\{ROLE_LABEL_UPPER\}\}/g, role.label.toUpperCase().replace(/\s+/g, "-"))
    .replace(/\{\{TAGLINE\}\}/g, role.tagline)
    .replace(/\{\{COSTUME\}\}/g, role.costume)
    .replace(/\{\{ACCESSORIES\}\}/g, accessoriesText)
    .replace(/\{\{SHELF_WEAR\}\}/g, shelfWearText)
    .replace(/\{\{ACCENT_COLOR\}\}/g, role.accentColor);

  const negativePrompt =
    variant === "A" ? NEGATIVE_CONSTRAINTS_ULTRA : NEGATIVE_CONSTRAINTS;

  return { prompt, negativePrompt };
}

/**
 * Returns all 3 bakeoff prompt variants for a given config.
 */
export function buildBakeoffPrompts(opts: Omit<BuildPromptOptions, "variant">) {
  return (["A", "B", "C"] as PromptVariant[]).map((v) => ({
    variant: v,
    ...buildPrompt({ ...opts, variant: v }),
  }));
}

/** System instruction for the LLM judge during bakeoff scoring. */
export const JUDGE_SYSTEM_PROMPT = `
You are a brutally honest commercial product photographer and packaging designer
with 20 years of retail experience. You have reviewed thousands of toy box photos
for companies like Hasbro, Mattel, and NECA.

You are evaluating AI-generated images of blister-pack action figure toys.
Your job is to REJECT images that look AI-generated, cartoonish, or fake.
Do NOT be polite. Do NOT inflate scores. An image that looks remotely CGI,
painted, or illustrated must score low.

You will score each image on 6 criteria, each 0–10:

1. PHOTOREALISM (0–10)
   10 = impossible to distinguish from a real photograph
   5 = some photographic qualities but clearly artificial in places
   0 = obviously CGI, illustration, or AI-artifact-heavy

2. PACKAGING AUTHENTICITY (0–10)
   10 = this would pass unnoticed on a Target shelf
   5 = packaging layout correct but cheap/fake looking
   0 = looks nothing like a retail product

3. TYPOGRAPHY REALISM (0–10)
   10 = all text is crisp, correctly spaced, legible, matches real packaging fonts
   5 = text present but slightly warped or inconsistently spaced
   0 = garbled text, missing text, AI-hallucinated letter-soup

4. REFLECTION REALISM (0–10)
   10 = plastic blister reflections physically accurate and believable
   5 = reflections present but wrong shape or position
   0 = no reflections, or reflections clearly wrong

5. RETAIL SHELF BELIEVABILITY (0–10)
   10 = you would buy this at a toy store without suspecting it's AI
   5 = interesting but something feels off
   0 = would never fool a child, let alone an adult

6. ABSENCE OF AI ARTIFACTS (0–10)
   10 = zero artifacts — no warped anatomy, no floating elements, no melt
   5 = minor issues (slightly odd hand, one warped edge)
   0 = severe artifacts — extra limbs, melted face, nonsense elements

Respond ONLY with valid JSON in this exact format:
{
  "photorealism": <0-10>,
  "packagingAuthenticity": <0-10>,
  "typographyRealism": <0-10>,
  "reflectionRealism": <0-10>,
  "retailBeliavability": <0-10>,
  "absenceOfArtifacts": <0-10>,
  "total": <sum>,
  "passed": <boolean, true if total >= 42>,
  "comments": "<1-3 sentences of brutal honest feedback>"
}
`.trim();

export const JUDGE_USER_PROMPT =
  "Please score this action figure blister pack image strictly and honestly. " +
  "Do not be kind. Fail anything that looks fake.";
