import type { Role } from "@/types";

export const ROLES: Role[] = [
  {
    id: "founder",
    label: "Founder Edition",
    emoji: "🚀",
    tagline: "SHIP IT. BUILD IT. OWN IT.",
    costume:
      "sleek black turtleneck, tailored dark trousers, minimal white sneakers, confident posture",
    accessories: [
      "tiny pitch deck booklet",
      "miniature MacBook Pro",
      "espresso cup",
      "golden Rolodex",
    ],
    accentColor: "#F59E0B",
  },
  {
    id: "ceo",
    label: "CEO",
    emoji: "👔",
    tagline: "VISION. EXECUTION. IMPACT.",
    costume:
      "premium navy suit, white pocket square, power tie, polished Oxford shoes",
    accessories: [
      "leather briefcase",
      "boardroom gavel",
      "profit chart scroll",
      "golden pen",
    ],
    accentColor: "#3B82F6",
  },
  {
    id: "developer",
    label: "Developer",
    emoji: "💻",
    tagline: "COMMIT. PUSH. DEPLOY.",
    costume:
      "relaxed hoodie with subtle code pattern, dark jeans, classic sneakers, headphones around neck",
    accessories: [
      "tiny mechanical keyboard",
      "miniature monitor showing code",
      "energy drink can",
      "USB-C multi-hub",
    ],
    accentColor: "#10B981",
  },
  {
    id: "creative",
    label: "Creative Director",
    emoji: "🎨",
    tagline: "DESIGN. INSPIRE. CAPTIVATE.",
    costume:
      "stylish oversized blazer, wide-leg trousers, statement turtleneck, avant-garde sneakers",
    accessories: [
      "miniature Pantone fan",
      "Wacom tablet",
      "mood board roll",
      "artisan coffee cup",
    ],
    accentColor: "#EC4899",
  },
  {
    id: "scientist",
    label: "Scientist",
    emoji: "🔬",
    tagline: "HYPOTHESIZE. TEST. DISCOVER.",
    costume:
      "crisp white lab coat with embroidered name tag, protective goggles pushed up on forehead, latex gloves folded at wrist",
    accessories: [
      "miniature test tube rack",
      "molecule model",
      "lab notebook",
      "beaker with glowing liquid",
    ],
    accentColor: "#06B6D4",
  },
  {
    id: "gamer",
    label: "Gamer",
    emoji: "🎮",
    tagline: "PLAY. WIN. RESPAWN.",
    costume:
      "gaming jersey with number, cargo pants, limited-edition sneakers, gaming headset on head",
    accessories: [
      "miniature controller",
      "trophy",
      "energy drink",
      "RGB keyboard slice",
    ],
    accentColor: "#8B5CF6",
  },
  {
    id: "explorer",
    label: "Explorer",
    emoji: "🧭",
    tagline: "WANDER. DISCOVER. RETURN.",
    costume:
      "field jacket with multiple pockets, cargo pants, worn leather boots, adventure hat",
    accessories: [
      "miniature compass",
      "binoculars",
      "rolled map",
      "hiking backpack",
    ],
    accentColor: "#84CC16",
  },
];

export const DEFAULT_ROLE_ID = "founder";

export function getRoleById(id: string): Role {
  return ROLES.find((r) => r.id === id) ?? ROLES[0];
}
