export type DemoTheme = "dark" | "light" | "ink" | "sand";

export interface DemoProduct {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  accent: string;
  layout: number;
  categoryName: string;
  categorySlug: string;
  pages: number;
  features: string[];
  technologies: string[];
  startingPrice: string;
}

const THEME_BY_LAYOUT: readonly DemoTheme[] = [
  "dark",  // 0: Business / Agency
  "light", // 1: Minimal / Academy / Clinic
  "ink",   // 2: E-commerce
  "sand",  // 3: Real Estate
  "ink",   // 4: SaaS / Launchpad
  "light", // 5: Magazine / Editorial
  "sand",  // 6: Restaurant / Hospitality
  "dark",  // 7: Portfolio / Studio
];

export function normalizeLayout(layout: number): number {
  return ((Math.trunc(layout) % 8) + 8) % 8;
}

export function getDemoTheme(layout: number): DemoTheme {
  return THEME_BY_LAYOUT[normalizeLayout(layout)] ?? "dark";
}

export function safeAccent(accent: string | null | undefined): string {
  return /^#[0-9a-f]{6}$/i.test(accent ?? "") ? accent! : "#2F6BFF";
}

export const DEMO_FORM_NOTICE =
  "Demo interaction — form submission is disabled in live previews.";

/** Deterministic numeric hash for consistent per-product mock details */
export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
