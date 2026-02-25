/**
 * Storage abstraction.
 * - Dev (USE_LOCAL_STORAGE=true): saves files to public/generated/
 * - Production: AWS S3 or Cloudflare R2
 */

import * as fs from "fs/promises";
import * as path from "path";

const useLocal = process.env.USE_LOCAL_STORAGE === "true";
const bucket = process.env.STORAGE_BUCKET ?? "action-figure-box";
const region = process.env.STORAGE_REGION ?? "us-east-1";
const endpoint = process.env.STORAGE_ENDPOINT; // undefined = AWS
const publicBase = process.env.STORAGE_PUBLIC_BASE_URL ?? "";
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// ─── S3 client ────────────────────────────────────────────────────────────────

async function getS3() {
  const { S3Client } = await import("@aws-sdk/client-s3");
  return new S3Client({
    region,
    ...(endpoint ? { endpoint, forcePathStyle: true } : {}),
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  });
}

// ─── Upload ───────────────────────────────────────────────────────────────────

export interface UploadResult {
  key: string;
  url: string;
}

export async function uploadBuffer(
  buffer: Buffer,
  key: string,
  contentType: string
): Promise<UploadResult> {
  if (useLocal) {
    const dir = path.join(process.cwd(), "public", "generated");
    await fs.mkdir(dir, { recursive: true });
    const filename = key.replace(/\//g, "_");
    await fs.writeFile(path.join(dir, filename), buffer);
    return { key, url: `${appUrl}/generated/${filename}` };
  }

  const { PutObjectCommand } = await import("@aws-sdk/client-s3");
  const s3 = await getS3();

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      CacheControl: "public, max-age=86400",
    })
  );

  const base = publicBase || `https://${bucket}.s3.${region}.amazonaws.com`;
  return { key, url: `${base}/${key}` };
}

export async function uploadBase64Image(
  base64: string,
  key: string
): Promise<UploadResult> {
  // strip data URI prefix if present
  const raw = base64.replace(/^data:image\/\w+;base64,/, "");
  const buffer = Buffer.from(raw, "base64");
  return uploadBuffer(buffer, key, "image/jpeg");
}

// ─── Fetch remote image and store ────────────────────────────────────────────

export async function storeRemoteImage(
  url: string,
  key: string
): Promise<UploadResult> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch remote image: ${res.status}`);
  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const ct = res.headers.get("content-type") ?? "image/jpeg";
  return uploadBuffer(buffer, key, ct);
}

// ─── Presigned URL for HD download ───────────────────────────────────────────

export async function getPresignedDownloadUrl(key: string): Promise<string> {
  if (useLocal) {
    const filename = key.replace(/\//g, "_");
    return `${appUrl}/generated/${filename}`;
  }

  const { GetObjectCommand } = await import("@aws-sdk/client-s3");
  const { getSignedUrl } = await import("@aws-sdk/s3-request-presigner");
  const s3 = await getS3();

  return getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn: 60 * 60 } // 1 hour
  );
}
