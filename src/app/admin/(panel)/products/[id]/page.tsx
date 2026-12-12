import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { parseJsonArray } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ProductEditorForm, type PackageData } from "@/components/admin/ProductEditorForm";
import { ProductDangerZone } from "@/components/admin/ProductDangerZone";

export const metadata = {
  title: "Edit Product",
};

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ saved?: string | string[] }>;

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  await requireAdmin();

  const [{ id }, sp] = await Promise.all([params, searchParams]);

  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: {
        packages: true,
        _count: { select: { orderItems: true } },
      },
    }),
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, code: true },
    }),
  ]);

  if (!product) notFound();

  const packages: PackageData[] = product.packages
    .filter((p): p is typeof p & { tier: "STARTER" | "PROFESSIONAL" | "COMPLETE" } =>
      p.tier === "STARTER" || p.tier === "PROFESSIONAL" || p.tier === "COMPLETE",
    )
    .map((p) => ({
      tier: p.tier,
      name: p.name,
      price: p.price,
      inclusions: parseJsonArray(p.inclusions),
      active: p.active,
    }));

  return (
    <div>
      <div className="adm-breadcrumb">
        <Link href="/admin/products">Products</Link>
        <span>/</span>
        <span>{product.slug}</span>
      </div>
      <div className="adm-head">
        <div>
          <div className="adm-kicker">01 · Edit Product</div>
          <h1 className="adm-title">{product.name}</h1>
          <p className="adm-subtitle adm-mono">/{product.slug}</p>
        </div>
        <div className="adm-actions">
          <StatusBadge status={product.status} />
          <Link
            href={`/websites/${product.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn--sm"
          >
            Public Page ↗
          </Link>
        </div>
      </div>

      <ProductEditorForm
        justCreated={sp.saved === "1"}
        categories={categories}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          tagline: product.tagline,
          description: product.description,
          categoryId: product.categoryId,
          status: product.status,
          featured: product.featured,
          showcase: product.showcase,
          sortOrder: product.sortOrder,
          accent: product.accent,
          layout: product.layout,
          pages: product.pages,
          demoUrl: product.demoUrl ?? "",
          previewImage: product.previewImage,
          screenshots: parseJsonArray(product.screenshots),
          features: parseJsonArray(product.features),
          technologies: parseJsonArray(product.technologies),
          responsiveInfo: product.responsiveInfo ?? "",
          deliveryFile: product.deliveryFile,
          deliveryInstructions: product.deliveryInstructions ?? "",
          updatedAt: product.updatedAt.toISOString(),
          packages,
        }}
      />

      <ProductDangerZone
        productId={product.id}
        status={product.status}
        orderItemCount={product._count.orderItems}
      />
    </div>
  );
}
