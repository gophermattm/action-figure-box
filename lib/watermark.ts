/**
 * Server-side watermarking using Sharp.
 * Adds a diagonal "PREVIEW · actionfigurebox.com" SVG overlay.
 */

import sharp from "sharp";

const WATERMARK_TEXT = "PREVIEW · actionfigurebox.com";
const REPEAT = 4; // repetitions across diagonal

function buildWatermarkSvg(width: number, height: number): Buffer {
  const diagonal = Math.sqrt(width * width + height * height);
  const spacing = diagonal / REPEAT;
  const angle = -35;

  // Build repeated text lines in SVG
  const lines = Array.from({ length: REPEAT + 2 }, (_, i) => {
    const offset = (i - 1) * spacing;
    return `<text
      x="50%"
      y="${height / 2}"
      transform="rotate(${angle} ${width / 2} ${height / 2}) translate(0 ${offset})"
      font-family="Arial, sans-serif"
      font-size="28"
      font-weight="700"
      letter-spacing="6"
      fill="rgba(255,255,255,0.18)"
      text-anchor="middle"
      dominant-baseline="middle"
    >${WATERMARK_TEXT}</text>`;
  }).join("\n");

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    <filter id="blur">
      <feGaussianBlur stdDeviation="0.5"/>
    </filter>
  </defs>
  ${lines}
</svg>`.trim();

  return Buffer.from(svg);
}

export async function addWatermark(
  inputBuffer: Buffer
): Promise<Buffer> {
  const image = sharp(inputBuffer);
  const meta = await image.metadata();
  const width = meta.width ?? 1024;
  const height = meta.height ?? 1366;

  const watermarkSvg = buildWatermarkSvg(width, height);

  return image
    .composite([{ input: watermarkSvg, blend: "over" }])
    .jpeg({ quality: 82, progressive: true })
    .toBuffer();
}

/**
 * Strip EXIF / metadata for privacy before storage.
 */
export async function stripMetadata(inputBuffer: Buffer): Promise<Buffer> {
  return sharp(inputBuffer)
    .rotate() // auto-rotate from EXIF, then strip
    .withMetadata({}) // clear all metadata
    .jpeg({ quality: 90 })
    .toBuffer();
}

/**
 * Resize and pad to a consistent canvas.
 * Portrait 3:4 at 1024×1366.
 */
export async function normalizeForGeneration(
  inputBuffer: Buffer
): Promise<Buffer> {
  return sharp(inputBuffer)
    .rotate() // handle phone orientation
    .resize(1024, 1366, { fit: "cover", position: "top" })
    .jpeg({ quality: 92 })
    .toBuffer();
}
