/**
 * Negative constraints shared across ALL prompt variants.
 * These prevent the image model from drifting into non-photoreal territory.
 */

export const NEGATIVE_CONSTRAINTS = `
cartoon, anime, manga, illustration, painting, watercolor, oil paint, sketch,
3D render, CGI, digital art, concept art, stylized, low-poly, pixel art,
vector art, flat design, cel shading, claymation, stop-motion look,
extra limbs, extra fingers, deformed hands, mutated anatomy, fused fingers,
missing limbs, cropped torso, floating elements, incorrect proportions,
warped plastic, melted plastic, distorted packaging, crushed box, torn card,
illegible text, blurry text, garbled text, no text, missing barcode,
blurry face, deformed face, uncanny valley face, celebrity face,
NSFW, gore, violence, weapons, offensive content,
overexposed, underexposed, blown highlights, heavy grain, JPEG artifacts,
vignette overload, lens distortion, fisheye, anamorphic bokeh blur,
composite photo, collage, multiple products, more than one blister pack,
background clutter, colorful shelf background, text on background,
floating shadows, missing ground plane, tilted perspective,
watermark, signature, logo on image (other than packaging), artist name
`.trim().replace(/\n/g, ", ");

/**
 * Variant-specific extra negatives for highest-fidelity prompt (Variant A).
 */
export const NEGATIVE_CONSTRAINTS_ULTRA = NEGATIVE_CONSTRAINTS + `,
soft focus, depth-of-field blur on packaging, motion blur, HDR tone mapping,
chromatic aberration, heavy vignette, fake bokeh
`.trim().replace(/\n/g, ", ");
