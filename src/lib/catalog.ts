import "server-only";
import { cache } from "react";
import { db } from "./db";
import { parseJsonArray, previewFor } from "./format";

export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: { name: string; slug: string; code: string };
  fromPrice: number;
  preview: string;
  demoUrl: string | null;
  accent: string;
  pages: number;
  featured: boolean;
  createdAt: string;
  defaultPackageId: string | null;
  defaultPackageName: string | null;
};

export type CategoryWithCount = { id: string; name: string; slug: string; code: string; count: number };

const productInclude = {
  category: true,
  packages: { where: { active: true }, orderBy: { price: "asc" as const } },
};

type ProductRow = Awaited<ReturnType<typeof findPublished>>[number];

function findPublished() {
  return db.product.findMany({
    where: { status: "PUBLISHED" },
    include: productInclude,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export function toCard(p: ProductRow): CardProduct {
  const cheapest = p.packages[0];
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    description: p.description,
    category: { name: p.category.name, slug: p.category.slug, code: p.category.code ?? p.category.slug.slice(0, 3).toUpperCase() },
    fromPrice: cheapest?.price ?? 0,
    preview: previewFor(p),
    demoUrl: p.demoUrl,
    accent: p.accent,
    pages: p.pages,
    featured: p.featured,
    createdAt: p.createdAt.toISOString(),
    defaultPackageId: cheapest?.id ?? null,
    defaultPackageName: cheapest?.name ?? null,
  };
}

export const getPublishedProducts = cache(async () => {
  const rows = await findPublished();
  return rows.filter((p) => p.packages.length > 0).map(toCard);
});

export const getShowcaseProducts = cache(async () => {
  const rows = await db.product.findMany({
    where: { status: "PUBLISHED", showcase: true },
    include: productInclude,
    orderBy: [{ sortOrder: "asc" }],
    take: 6,
  });
  return rows.filter((p) => p.packages.length > 0).map(toCard);
});

export const getCategories = cache(async (): Promise<CategoryWithCount[]> => {
  const cats = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
  });
  return cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, code: c.code ?? c.slug.slice(0, 3).toUpperCase(), count: c._count.products }));
});

export const getProductBySlug = cache(async (slug: string) => {
  const p = await db.product.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: productInclude,
  });
  if (!p) return null;
  return {
    ...toCard(p),
    packages: p.packages.map((pk) => ({
      id: pk.id,
      tier: pk.tier,
      name: pk.name,
      price: pk.price,
      inclusions: parseJsonArray(pk.inclusions),
    })),
    features: parseJsonArray(p.features),
    technologies: parseJsonArray(p.technologies),
    screenshots: parseJsonArray(p.screenshots),
    responsiveInfo: p.responsiveInfo,
    layout: p.layout,
    categoryId: p.categoryId,
    updatedAt: p.updatedAt.toISOString(),
  };
});

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;

export async function getRelatedProducts(productId: string, categoryId: string, take = 3) {
  const sameCat = await db.product.findMany({
    where: { status: "PUBLISHED", categoryId, NOT: { id: productId } },
    include: productInclude,
    take,
  });
  let rows = sameCat;
  if (rows.length < take) {
    const others = await db.product.findMany({
      where: { status: "PUBLISHED", NOT: { id: { in: [productId, ...rows.map((r) => r.id)] } } },
      include: productInclude,
      orderBy: { featured: "desc" },
      take: take - rows.length,
    });
    rows = [...rows, ...others];
  }
  return rows.filter((p) => p.packages.length > 0).map(toCard);
}
