"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { linesToJson, parseJsonArray, slugify } from "@/lib/format";
import {
  deleteDeliverable,
  deleteMedia,
  saveDeliverable,
  saveImage,
  UploadError,
} from "@/lib/storage";
import { fieldErrors, type FieldErrors } from "@/lib/validation";

export type ProductFormState = {
  ok?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: FieldErrors;
  savedAt?: number;
};

export type DeleteProductState = {
  error?: string;
};

const TIERS = ["STARTER", "PROFESSIONAL", "COMPLETE"] as const;

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((v) => (v ? v : undefined))
  .refine(
    (v) => !v || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v.startsWith("http") ? v : `https://${v}`),
    "Enter a valid URL",
  )
  .transform((v) => (v && !v.startsWith("http") ? `https://${v}` : v));

const packageInputSchema = z.object({
  tier: z.enum(TIERS),
  active: z.boolean(),
  name: z.string().trim().min(1, "Package name is required").max(120),
  priceEuros: z
    .string()
    .trim()
    .transform((v) => (v === "" ? NaN : Number(v.replace(",", "."))))
    .refine((n) => Number.isFinite(n) && n >= 0 && n <= 1_000_000, "Enter a valid non-negative price"),
  inclusions: z.string().max(8000).optional(),
});

const productSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(160),
  slug: z.string().trim().max(100).optional(),
  tagline: z.string().trim().min(2, "Tagline is required").max(240),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(10000),
  categoryId: z.string().trim().min(1, "Select a category"),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  featured: z.boolean(),
  showcase: z.boolean(),
  sortOrder: z.coerce.number().int().min(-9999).max(99999),
  accent: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Accent must be a 6-digit hex color (e.g. #2F6BFF)"),
  layout: z.coerce.number().int().min(0).max(7),
  pages: z.coerce.number().int().min(1, "Must be at least 1 page").max(500),
  demoUrl: optionalUrl,
  features: z.string().max(10000).optional(),
  technologies: z.string().max(4000).optional(),
  responsiveInfo: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((v) => v || null),
  deliveryInstructions: z
    .string()
    .trim()
    .max(5000)
    .optional()
    .transform((v) => v || null),
  packages: z.array(packageInputSchema).length(3),
});

function revalidateProductPaths(slugs: Array<string | null | undefined>, id?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (id) revalidatePath(`/admin/products/${id}`);
  revalidatePath("/");
  revalidatePath("/websites");
  for (const s of slugs) {
    if (s) revalidatePath(`/websites/${s}`);
  }
}

export async function saveProductAction(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const rawPackages = TIERS.map((tier) => ({
    tier,
    active: formData.get(`pkg_${tier}_active`) === "on",
    name: String(formData.get(`pkg_${tier}_name`) ?? ""),
    priceEuros: String(formData.get(`pkg_${tier}_price`) ?? ""),
    inclusions: String(formData.get(`pkg_${tier}_inclusions`) ?? ""),
  }));

  const parsed = productSchema.safeParse({
    id: String(formData.get("id") ?? "") || undefined,
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    tagline: String(formData.get("tagline") ?? ""),
    description: String(formData.get("description") ?? ""),
    categoryId: String(formData.get("categoryId") ?? ""),
    status: String(formData.get("status") ?? "DRAFT"),
    featured: formData.get("featured") === "on",
    showcase: formData.get("showcase") === "on",
    sortOrder: formData.get("sortOrder") ?? 0,
    accent: String(formData.get("accent") ?? "#2F6BFF"),
    layout: formData.get("layout") ?? 0,
    pages: formData.get("pages") ?? 5,
    demoUrl: String(formData.get("demoUrl") ?? ""),
    features: String(formData.get("features") ?? ""),
    technologies: String(formData.get("technologies") ?? ""),
    responsiveInfo: String(formData.get("responsiveInfo") ?? ""),
    deliveryInstructions: String(formData.get("deliveryInstructions") ?? ""),
    packages: rawPackages,
  });

  if (!parsed.success) {
    const errs = fieldErrors(parsed.error);
    const firstIssue = parsed.error.issues[0];
    return {
      error: firstIssue ? firstIssue.message : "Please check the highlighted fields.",
      fieldErrors: errs,
    };
  }

  const data = parsed.data;
  const computedSlug = slugify(data.slug && data.slug.length > 0 ? data.slug : data.name);
  if (!computedSlug) {
    return {
      error: "Slug could not be generated from the product name.",
      fieldErrors: { slug: "Enter a valid URL slug" },
    };
  }

  const existing = data.id
    ? await db.product.findUnique({ where: { id: data.id } })
    : null;
  if (data.id && !existing) {
    return { error: "Product not found." };
  }

  // Ensure category exists
  const category = await db.category.findUnique({
    where: { id: data.categoryId },
    select: { id: true },
  });
  if (!category) {
    return {
      error: "Selected category does not exist.",
      fieldErrors: { categoryId: "Select a valid category" },
    };
  }

  // Ensure slug is unique
  const slugConflict = await db.product.findUnique({
    where: { slug: computedSlug },
    select: { id: true },
  });
  if (slugConflict && slugConflict.id !== existing?.id) {
    return {
      error: `Slug "${computedSlug}" is already in use by another product.`,
      fieldErrors: { slug: "This slug is already taken" },
    };
  }

  // Handle uploads
  const newlyUploadedMedia: string[] = [];
  let newlyUploadedDeliverable: string | null = null;
  const oldMediaToDelete: string[] = [];
  let oldDeliverableToDelete: string | null = null;

  let nextPreviewImage: string | null = existing?.previewImage ?? null;
  let nextScreenshots: string[] = [];
  let nextDeliveryFile: string | null = existing?.deliveryFile ?? null;

  try {
    // 1. Preview image
    const removePreview = formData.get("removePreviewImage") === "1";
    const previewFile = formData.get("previewImageFile");
    if (previewFile instanceof File && previewFile.size > 0) {
      const savedUrl = await saveImage(previewFile);
      newlyUploadedMedia.push(savedUrl);
      if (existing?.previewImage) oldMediaToDelete.push(existing.previewImage);
      nextPreviewImage = savedUrl;
    } else if (removePreview && existing?.previewImage) {
      oldMediaToDelete.push(existing.previewImage);
      nextPreviewImage = null;
    }

    // 2. Existing screenshots (keep only those still listed in keepScreenshots)
    const existingShots = parseJsonArray(existing?.screenshots);
    const keepSet = new Set(
      formData
        .getAll("keepScreenshots")
        .filter((v): v is string => typeof v === "string"),
    );
    for (const url of existingShots) {
      if (keepSet.has(url)) {
        nextScreenshots.push(url);
      } else {
        oldMediaToDelete.push(url);
      }
    }

    // New screenshot uploads
    const shotFiles = formData.getAll("screenshotFiles");
    for (const entry of shotFiles) {
      if (entry instanceof File && entry.size > 0) {
        const savedUrl = await saveImage(entry);
        newlyUploadedMedia.push(savedUrl);
        nextScreenshots.push(savedUrl);
      }
    }

    // 3. Deliverable file
    const removeDeliverable = formData.get("removeDeliverable") === "1";
    const deliverableFile = formData.get("deliverableFile");
    if (deliverableFile instanceof File && deliverableFile.size > 0) {
      const savedKey = await saveDeliverable(deliverableFile);
      newlyUploadedDeliverable = savedKey;
      if (existing?.deliveryFile) oldDeliverableToDelete = existing.deliveryFile;
      nextDeliveryFile = savedKey;
    } else if (removeDeliverable && existing?.deliveryFile) {
      oldDeliverableToDelete = existing.deliveryFile;
      nextDeliveryFile = null;
    }
  } catch (err) {
    // Rollback any newly saved files
    await Promise.all([
      ...newlyUploadedMedia.map((u) => deleteMedia(u)),
      newlyUploadedDeliverable ? deleteDeliverable(newlyUploadedDeliverable) : Promise.resolve(),
    ]);
    if (err instanceof UploadError) {
      return { error: err.message };
    }
    return { error: "Failed to upload one or more files. Please try again." };
  }

  let savedId: string;
  try {
    const productFields = {
      name: data.name,
      slug: computedSlug,
      tagline: data.tagline,
      description: data.description,
      categoryId: data.categoryId,
      status: data.status,
      featured: data.featured,
      showcase: data.showcase,
      sortOrder: data.sortOrder,
      accent: data.accent,
      layout: data.layout,
      pages: data.pages,
      demoUrl: data.demoUrl ?? null,
      previewImage: nextPreviewImage,
      screenshots: JSON.stringify(nextScreenshots),
      features: linesToJson(data.features),
      technologies: linesToJson(data.technologies),
      responsiveInfo: data.responsiveInfo,
      deliveryFile: nextDeliveryFile,
      deliveryInstructions: data.deliveryInstructions,
    };

    const result = await db.$transaction(async (tx) => {
      const product = existing
        ? await tx.product.update({
            where: { id: existing.id },
            data: productFields,
          })
        : await tx.product.create({
            data: productFields,
          });

      for (const pkg of data.packages) {
        const priceCents = Math.round(pkg.priceEuros * 100);
        await tx.package.upsert({
          where: {
            productId_tier: {
              productId: product.id,
              tier: pkg.tier,
            },
          },
          create: {
            productId: product.id,
            tier: pkg.tier,
            name: pkg.name,
            price: priceCents,
            inclusions: linesToJson(pkg.inclusions),
            active: pkg.active,
          },
          update: {
            name: pkg.name,
            price: priceCents,
            inclusions: linesToJson(pkg.inclusions),
            active: pkg.active,
          },
        });
      }

      return product;
    });

    savedId = result.id;
  } catch {
    // Cleanup newly uploaded files since DB failed
    await Promise.all([
      ...newlyUploadedMedia.map((u) => deleteMedia(u)),
      newlyUploadedDeliverable ? deleteDeliverable(newlyUploadedDeliverable) : Promise.resolve(),
    ]);
    return { error: "Could not save product. Please verify all fields and try again." };
  }

  // DB succeeded: delete replaced/removed files
  await Promise.all([
    ...oldMediaToDelete.map((u) => deleteMedia(u)),
    oldDeliverableToDelete ? deleteDeliverable(oldDeliverableToDelete) : Promise.resolve(),
  ]);

  revalidateProductPaths([existing?.slug, computedSlug], savedId);

  if (!existing) {
    redirect(`/admin/products/${savedId}?saved=1`);
  }

  return {
    ok: true,
    message: "Product and packages saved.",
    savedAt: Date.now(),
  };
}

const archiveSchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});

export async function toggleArchiveProductAction(formData: FormData) {
  await requireAdmin();

  const parsed = archiveSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    status: String(formData.get("status") ?? ""),
  });
  if (!parsed.success) return;

  const product = await db.product.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status },
    select: { id: true, slug: true },
  });

  revalidateProductPaths([product.slug], product.id);
}

const deleteSchema = z.object({
  id: z.string().trim().min(1),
});

export async function deleteProductAction(
  _prev: DeleteProductState,
  formData: FormData,
): Promise<DeleteProductState> {
  await requireAdmin();

  const parsed = deleteSchema.safeParse({
    id: String(formData.get("id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Invalid product ID." };
  }

  const product = await db.product.findUnique({
    where: { id: parsed.data.id },
    select: {
      id: true,
      slug: true,
      previewImage: true,
      screenshots: true,
      deliveryFile: true,
      _count: { select: { orderItems: true } },
    },
  });

  if (!product) {
    return { error: "Product not found." };
  }

  if (product._count.orderItems > 0) {
    return {
      error: `This product is referenced by ${product._count.orderItems} order ${product._count.orderItems === 1 ? "item" : "items"} and cannot be permanently deleted. Archive it instead.`,
    };
  }

  await db.product.delete({ where: { id: product.id } });

  const shots = parseJsonArray(product.screenshots);
  await Promise.all([
    deleteMedia(product.previewImage),
    ...shots.map((u) => deleteMedia(u)),
    deleteDeliverable(product.deliveryFile),
  ]);

  revalidateProductPaths([product.slug]);
  redirect("/admin/products");
}
