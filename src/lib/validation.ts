import { z } from "zod";

export const WEBSITE_TYPES = [
  "Business Website",
  "Portfolio Website",
  "E-commerce Store",
  "Real Estate Website",
  "Restaurant Website",
  "Agency Website",
  "Landing Page",
  "Blog / Magazine",
  "SaaS Website",
  "Educational Platform",
  "Web Application",
  "Other",
] as const;

export const BUDGETS = ["< €2,500", "€2,500 – €5,000", "€5,000 – €10,000", "€10,000 – €25,000", "€25,000+", "Not sure yet"] as const;

export const TIMELINES = ["ASAP (< 2 weeks)", "2 – 4 weeks", "1 – 2 months", "2 – 3 months", "Flexible"] as const;

const text = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(min, min <= 1 ? `${label} is required` : `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((v) => (v ? v : undefined))
  .refine((v) => !v || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v.startsWith("http") ? v : `https://${v}`), "Enter a valid URL")
  .transform((v) => (v && !v.startsWith("http") ? `https://${v}` : v));

export const customRequestSchema = z.object({
  fullName: text(2, 120, "Full name"),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")).pipe(z.string().max(200)),
  businessName: z.string().trim().max(160).optional().transform((v) => v || undefined),
  websiteType: z.enum(WEBSITE_TYPES, { error: "Select a website type" }),
  description: text(20, 5000, "Project description"),
  budget: z.enum(BUDGETS, { error: "Select a budget range" }),
  timeline: z.enum(TIMELINES, { error: "Select a timeline" }),
  referenceUrl: optionalUrl,
});

export const contactSchema = z.object({
  name: text(2, 120, "Name"),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")).pipe(z.string().max(200)),
  subject: text(2, 160, "Subject"),
  message: text(10, 5000, "Message"),
});

export const checkoutSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
  name: z.string().trim().max(120).optional(),
  items: z
    .array(z.object({ productId: z.string().min(1).max(64), packageId: z.string().min(1).max(64) }))
    .min(1, "Your cart is empty")
    .max(20),
});

export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export const registerSchema = credentialsSchema.extend({
  name: text(2, 120, "Name"),
});

export type FieldErrors = Record<string, string>;

export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
