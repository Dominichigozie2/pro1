"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";

export type CategoryActionState = {
  ok?: boolean;
  message?: string;
  error?: string;
};

const categorySchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, "Category name must be at least 2 characters").max(120),
  slug: z.string().trim().max(100).optional(),
  code: z
    .string()
    .trim()
    .max(12, "Code must be at most 12 characters")
    .optional()
    .transform((v) => (v ? v.toUpperCase() : null)),
  description: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => v || null),
  sortOrder: z.coerce.number().int().min(-9999).max(99999),
});

function revalidateCategoryPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  revalidatePath("/");
  revalidatePath("/websites");
}

export async function createCategoryAction(
  _prev: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  await requireAdmin();

  const parsed = categorySchema.safeParse({
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    code: String(formData.get("code") ?? ""),
    description: String(formData.get("description") ?? ""),
    sortOrder: formData.get("sortOrder") ?? 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid category data." };
  }

  const computedSlug = slugify(parsed.data.slug || parsed.data.name);
  if (!computedSlug) {
    return { error: "Could not derive a valid URL slug." };
  }

  const existing = await db.category.findUnique({
    where: { slug: computedSlug },
    select: { id: true },
  });
  if (existing) {
    return { error: `Slug "${computedSlug}" is already in use.` };
  }

  await db.category.create({
    data: {
      name: parsed.data.name,
      slug: computedSlug,
      code: parsed.data.code,
      description: parsed.data.description,
      sortOrder: parsed.data.sortOrder,
    },
  });

  revalidateCategoryPaths();
  return { ok: true, message: `Category "${parsed.data.name}" created.` };
}

export async function updateCategoryAction(
  _prev: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  await requireAdmin();

  const parsed = categorySchema.extend({ id: z.string().trim().min(1) }).safeParse({
    id: String(formData.get("id") ?? ""),
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    code: String(formData.get("code") ?? ""),
    description: String(formData.get("description") ?? ""),
    sortOrder: formData.get("sortOrder") ?? 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid category data." };
  }

  const computedSlug = slugify(parsed.data.slug || parsed.data.name);
  if (!computedSlug) {
    return { error: "Could not derive a valid URL slug." };
  }

  const conflict = await db.category.findUnique({
    where: { slug: computedSlug },
    select: { id: true },
  });
  if (conflict && conflict.id !== parsed.data.id) {
    return { error: `Slug "${computedSlug}" is already in use.` };
  }

  await db.category.update({
    where: { id: parsed.data.id },
    data: {
      name: parsed.data.name,
      slug: computedSlug,
      code: parsed.data.code,
      description: parsed.data.description,
      sortOrder: parsed.data.sortOrder,
    },
  });

  revalidateCategoryPaths();
  return { ok: true, message: `Category "${parsed.data.name}" updated.` };
}

const deleteCategorySchema = z.object({
  id: z.string().trim().min(1),
});

export async function deleteCategoryAction(
  _prev: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  await requireAdmin();

  const parsed = deleteCategorySchema.safeParse({
    id: String(formData.get("id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Invalid category ID." };
  }

  const cat = await db.category.findUnique({
    where: { id: parsed.data.id },
    select: { id: true, name: true, _count: { select: { products: true } } },
  });
  if (!cat) {
    return { error: "Category not found." };
  }

  if (cat._count.products > 0) {
    return {
      error: `Cannot delete "${cat.name}" because it has ${cat._count.products} ${cat._count.products === 1 ? "product" : "products"}. Reassign them first.`,
    };
  }

  await db.category.delete({ where: { id: cat.id } });
  revalidateCategoryPaths();
  return { ok: true, message: `Category "${cat.name}" deleted.` };
}
