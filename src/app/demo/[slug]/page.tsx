import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice, parseJsonArray } from "@/lib/format";
import { DemoBar } from "@/components/demo/DemoBar";
import {
  getDemoTheme,
  normalizeLayout,
  safeAccent,
  type DemoProduct,
} from "@/components/demo/types";
import { VariantBusiness } from "@/components/demo/VariantBusiness";
import { VariantMinimal } from "@/components/demo/VariantMinimal";
import { VariantCommerce } from "@/components/demo/VariantCommerce";
import { VariantRealEstate } from "@/components/demo/VariantRealEstate";
import { VariantSaas } from "@/components/demo/VariantSaas";
import { VariantMagazine } from "@/components/demo/VariantMagazine";
import { VariantRestaurant } from "@/components/demo/VariantRestaurant";
import { VariantPortfolio } from "@/components/demo/VariantPortfolio";

export const dynamic = "force-dynamic";

interface DemoPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.product.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { name: true, tagline: true },
  });

  if (!product) {
    return {
      title: "Live Demo Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${product.name} — Live Demo`,
    description: product.tagline,
    robots: { index: false, follow: false },
  };
}

function renderVariant(product: DemoProduct) {
  switch (normalizeLayout(product.layout)) {
    case 0:
      return <VariantBusiness product={product} />;
    case 1:
      return <VariantMinimal product={product} />;
    case 2:
      return <VariantCommerce product={product} />;
    case 3:
      return <VariantRealEstate product={product} />;
    case 4:
      return <VariantSaas product={product} />;
    case 5:
      return <VariantMagazine product={product} />;
    case 6:
      return <VariantRestaurant product={product} />;
    default:
      return <VariantPortfolio product={product} />;
  }
}

export default async function DemoPage({ params, searchParams }: DemoPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);

  const product = await db.product.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      category: { select: { name: true, slug: true } },
      packages: {
        where: { active: true },
        orderBy: { price: "asc" },
        take: 1,
      },
    },
  });

  if (!product) {
    notFound();
  }

  const embedParam = query.embed;
  const isEmbed =
    embedParam === "1" || (Array.isArray(embedParam) && embedParam[0] === "1");

  const accent = safeAccent(product.accent);
  const layout = normalizeLayout(product.layout);
  const theme = getDemoTheme(layout);

  const demoProduct: DemoProduct = {
    slug: product.slug,
    name: product.name,
    tagline: product.tagline,
    description: product.description,
    accent,
    layout,
    categoryName: product.category.name,
    categorySlug: product.category.slug,
    pages: product.pages,
    features: parseJsonArray(product.features),
    technologies: parseJsonArray(product.technologies),
    startingPrice: product.packages[0]
      ? formatPrice(product.packages[0].price)
      : formatPrice(14900),
  };

  const rootStyle = { "--d-accent": accent } as CSSProperties;

  return (
    <>
      {!isEmbed && <DemoBar name={demoProduct.name} slug={demoProduct.slug} />}
      <div
        className={`demo-root${isEmbed ? " demo-root--embed" : " demo-root--with-bar"}`}
        data-theme={theme}
        style={rootStyle}
      >
        {renderVariant(demoProduct)}
      </div>
    </>
  );
}
