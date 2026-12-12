export const CURRENCY = (process.env.STORE_CURRENCY || "eur").toLowerCase();

export function formatPrice(cents: number, currency = CURRENCY) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function linesToJson(value: string | null | undefined) {
  return JSON.stringify(
    (value ?? "")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean),
  );
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export function pad(n: number, size = 3) {
  return String(n).padStart(size, "0");
}

export function formatDate(d: Date | string) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(d));
}

export function formatDateTime(d: Date | string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(d));
}

export function previewFor(p: { slug: string; previewImage?: string | null; updatedAt?: Date | string }) {
  if (p.previewImage) return p.previewImage;
  const v = p.updatedAt ? new Date(p.updatedAt).getTime().toString(36) : "1";
  return `/mockups/${p.slug}?v=${v}`;
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
