import "server-only";
import { mkdir, writeFile, readFile, stat, unlink } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

/**
 * Local file storage.
 *  - storage/media        → public images (served by /media/[file] with long cache)
 *  - storage/deliverables → private purchase files (served only to paid orders)
 * For multi-instance/serverless production swap these functions for S3/R2/GCS.
 */
const ROOT = path.join(process.cwd(), "storage");
const DIRS = { media: path.join(ROOT, "media"), deliverables: path.join(ROOT, "deliverables") } as const;

const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};
const DELIVERABLE_EXT = ["zip", "pdf", "rar", "7z", "tar", "gz"];

const MAX_IMAGE = 8 * 1024 * 1024;
const MAX_DELIVERABLE = 200 * 1024 * 1024;

export class UploadError extends Error {}

function safeName(name: string) {
  return /^[a-zA-Z0-9_-]+\.[a-z0-9]{2,5}$/.test(name);
}

/** Save an uploaded image. Returns its public URL (/media/xxx.ext). */
export async function saveImage(file: File): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new UploadError("Images must be PNG, JPG, WEBP, AVIF or GIF");
  if (file.size > MAX_IMAGE) throw new UploadError("Images must be 8 MB or smaller");
  const buf = Buffer.from(await file.arrayBuffer());
  // Basic magic-number sniff so a renamed file can't masquerade as an image
  const sig = buf.subarray(0, 12).toString("hex");
  const okSig =
    sig.startsWith("89504e47") || sig.startsWith("ffd8ff") || sig.startsWith("47494638") || buf.subarray(8, 12).toString() === "WEBP" || buf.subarray(4, 12).toString().includes("ftyp");
  if (!okSig) throw new UploadError("File content does not look like a valid image");
  await mkdir(DIRS.media, { recursive: true });
  const name = `${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}.${ext}`;
  await writeFile(path.join(DIRS.media, name), buf);
  return `/media/${name}`;
}

/** Save a private deliverable. Returns a storage key (file name). */
export async function saveDeliverable(file: File): Promise<string> {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!DELIVERABLE_EXT.includes(ext)) throw new UploadError(`Deliverables must be one of: ${DELIVERABLE_EXT.join(", ")}`);
  if (file.size > MAX_DELIVERABLE) throw new UploadError("Deliverables must be 200 MB or smaller");
  await mkdir(DIRS.deliverables, { recursive: true });
  const key = `${crypto.randomUUID().replace(/-/g, "")}.${ext}`;
  await writeFile(path.join(DIRS.deliverables, key), Buffer.from(await file.arrayBuffer()));
  return key;
}

export async function readMedia(name: string) {
  if (!safeName(name)) return null;
  try {
    const p = path.join(/*turbopackIgnore: true*/ DIRS.media, name);
    const [buf, s] = await Promise.all([
      readFile(/*turbopackIgnore: true*/ p),
      stat(/*turbopackIgnore: true*/ p),
    ]);
    const ext = name.split(".").pop()!;
    const type = Object.entries(IMAGE_TYPES).find(([, e]) => e === ext)?.[0] ?? "application/octet-stream";
    return { buf, type, mtime: s.mtime };
  } catch {
    return null;
  }
}

export async function readDeliverable(key: string) {
  if (!safeName(key)) return null;
  try {
    return await readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ DIRS.deliverables, key));
  } catch {
    return null;
  }
}

export async function deleteMedia(url: string | null | undefined) {
  if (!url?.startsWith("/media/")) return;
  const name = url.slice(7);
  if (!safeName(name)) return;
  await unlink(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ DIRS.media, name)).catch(() => {});
}

export async function deleteDeliverable(key: string | null | undefined) {
  if (!key || !safeName(key)) return;
  await unlink(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ DIRS.deliverables, key)).catch(() => {});
}
