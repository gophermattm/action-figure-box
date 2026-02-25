/**
 * Base packaging prompt templates.
 * Three variants for bakeoff — A is maximum detail, C is lean.
 *
 * Placeholders: {{NAME}} {{ROLE_LABEL}} {{TAGLINE}} {{COSTUME}} {{ACCESSORIES}}
 *               {{SHELF_WEAR}} {{ACCENT_COLOR}}
 */

export type PromptVariant = "A" | "B" | "C";

// ─── Variant A — Maximum photoreal detail (Candidate A: Ultra model) ─────────

export const BASE_PROMPT_A = `
PHOTOGRAPHIC STUDIO PRODUCT SHOT of a retail blister-pack action figure toy.
The image is a REAL PHOTOGRAPH, not an illustration, not a render, not CGI.
Shot with a Phase One IQ4 150MP medium-format camera.

═══ PHOTOGRAPHY SETUP ═══
• Backdrop: seamless light-grey studio sweep, perfectly neutral
• Key light: 1.2m octabox at 45° camera-left, full power, 5500K
• Fill light: 0.8m strip softbox camera-right, −1.5 EV, 5500K
• Hair light: small strip softbox above-behind, +0.5 EV, for blister rim
• No visible shadows on backdrop (feathered out)
• Lens: 90mm macro equivalent, f/8, ISO 100
• Extremely sharp focus across entire packaging surface
• Subtle, natural vignette (darkened corners 15%)
• No bokeh — everything in sharp focus

═══ PACKAGING — CARD BACKING ═══
• Rigid coated cardboard, semi-matte finish, slight paper tooth texture
• Halftone dot micro-texture visible at 100% zoom (print authenticity)
• Dimensions: approx 19cm × 30cm (portrait)
• TOP BANNER (full width, 4cm tall): solid deep-navy blue (#0B1437) background
  – "ACTION FIGURE BOX" in bold, tight-tracking white sans-serif, ~32pt
  – Thin white divider line beneath
• BACKGROUND PRINT BEHIND BLISTER: dramatic gradient from deep space-navy to
  rich {{ACCENT_COLOR}}, photographic product-lifestyle quality, subtle
  abstract geometric shapes (clean, premium, not cluttered)
• PRODUCT NAME (large, below blister): "{{NAME}}" — 48pt bold uppercase
  display type, white, tight letter-spacing, subtle 1px black outline
• ROLE SUBTITLE: "{{ROLE_LABEL}}" — 20pt, clean, spaced, {{ACCENT_COLOR}} tint
• SERIES BADGE (upper-right card corner): "COLLECTOR SERIES" in gold foil
  deboss-effect badge, circular, ~2cm diameter
• AGE BADGE (upper-left, near blister): orange circle, white "8+" bold
• BARCODE (lower-right): standard retail UPC-A barcode, black on white,
  small white rectangle background, "0 12345 67890 5" below bars
• LEGAL TEXT (very bottom, 5pt): "© 2025 Action Figure Box LLC. All rights
  reserved. Manufactured by AFB Studios. Distributed in the US and Canada.
  Visit actionfigurebox.com"
• WARNING TRIANGLE (bottom-left): yellow triangle with "!" icon, 6pt text
  "WARNING: CHOKING HAZARD — Small parts. Not for children under 3 years."
• SKU (tiny, bottom-center): "AFB-{{ROLE_LABEL_UPPER}}-001"

═══ PACKAGING — BLISTER ═══
• Clear thermoformed PET plastic bubble, ovoid/domed, protrudes ~3cm from card
• Wall thickness: ~1.5mm (visible at edges as slight blue-tinted transparency)
• Two distinct specular highlights: large soft reflection from key light
  (upper-left diagonal, width ≈ 30% of blister), small crisp fill reflection
  (lower-right edge)
• Micro manufacturing marks: 2-3 hairline mold release scratches, subtle
• Slight fingerprint smudge near lower-right of blister (retail authenticity)
• The blister is heat-sealed to the card with a narrow translucent glue bead
• MAIN COMPARTMENT: tall central bubble holding the figure upright
• ACCESSORY COMPARTMENTS: 2–3 smaller bubbles arranged around main,
  each containing a mini accessory, clearly separated by card dividers

═══ THE ACTION FIGURE ═══
• Highly detailed 1:12 scale articulated action figure (≈15cm tall)
• The figure's face CLOSELY resembles the reference portrait:
  same facial structure, eye color, hair color and style, approximate age
• Costume: {{COSTUME}}
• Pose: confident, neutral-forward packaging pose — slight 3/4 body turn,
  arms relaxed at sides with slight bend, chin level, direct gaze
• Articulation point detail visible: shoulder ball joints, knee joints
• Shoes clearly match the costume description
• Figure stands on a small transparent display stand inside blister

═══ ACCESSORIES IN BLISTER ═══
{{ACCESSORIES}}

═══ SHELF WEAR ═══
{{SHELF_WEAR}}

═══ TAGLINE STICKER ═══
• Small rectangular sticker affixed to lower card: "{{TAGLINE}}"
  in black bold type on bright {{ACCENT_COLOR}} background, clean bold font

CRITICAL: This must be 100% photoreal. Zero illustration. Zero painterly brushwork.
Zero CGI sheen. Must pass for an actual retail product photograph.
`.trim();

// ─── Variant B — Standard detail (Candidate B: Fast model) ───────────────────

export const BASE_PROMPT_B = `
Professional studio product photograph of a retail toy blister-pack.
REAL PHOTOGRAPH — not an illustration, not a render.

Studio setup: neutral grey backdrop, professional softbox lighting (key + fill),
sharp focus, f/8 aperture equivalent, no background blur.

PACKAGING:
• Semi-matte cardboard backing with halftone print texture
• TOP BANNER: "ACTION FIGURE BOX" in white sans-serif on deep navy
• PRODUCT NAME: "{{NAME}}" — large bold uppercase white text on card
• ROLE SUBTITLE: "{{ROLE_LABEL}}" in {{ACCENT_COLOR}}
• COLLECTOR SERIES gold badge (upper right)
• Age "8+" orange badge
• UPC barcode lower right
• © 2025 Action Figure Box LLC legal text at bottom
• Choking hazard warning triangle

BLISTER:
• Clear PET plastic bubble, dome-shaped, protrudes from card
• Realistic specular highlights and reflections on plastic
• Heat-sealed edges visible
• Main figure compartment + 2 accessory compartments

ACTION FIGURE:
• 1:12 scale articulated figure, face resembles reference portrait
• Costume: {{COSTUME}}
• Upright packaging pose, confident stance

ACCESSORIES: {{ACCESSORIES}}

SHELF WEAR: {{SHELF_WEAR}}

Must look exactly like a product you'd find at Target or Walmart.
Photoreal. Not illustrated.
`.trim();

// ─── Variant C — Balanced (Candidate C: Dev/balanced model) ──────────────────

export const BASE_PROMPT_C = `
Ultra-realistic product photograph, retail toy store blister pack action figure.
Shot in professional photography studio on grey seamless backdrop.
Soft lighting, pin-sharp, completely photographic.

Packaging elements:
- "ACTION FIGURE BOX" header banner in deep navy
- Figure name "{{NAME}}" in large bold type
- Role: "{{ROLE_LABEL}}" subtitle
- Clear plastic blister with realistic reflections
- UPC barcode, age rating 8+, legal text, warning triangle
- Collector Series badge

Figure inside blister: 1:12 scale action figure resembling reference face,
wearing {{COSTUME}}, packaging pose.

Accessories visible: {{ACCESSORIES}}

{{SHELF_WEAR}}

Photoreal photograph, not a drawing, not CGI.
`.trim();

export const PROMPT_VARIANTS: Record<PromptVariant, string> = {
  A: BASE_PROMPT_A,
  B: BASE_PROMPT_B,
  C: BASE_PROMPT_C,
};

export const SHELF_WEAR_OFF =
  "No shelf wear — pristine mint condition, just off the factory floor.";

export const SHELF_WEAR_ON =
  "Light retail shelf wear: minor scuff on upper-left card corner (1cm), " +
  "one small price sticker ghost (slight adhesive residue) on blister, " +
  "micro-bend in lower-right card edge. Authentically used but collectible condition.";
