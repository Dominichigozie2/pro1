import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ProductEditorForm } from "@/components/admin/ProductEditorForm";

export const metadata = {
  title: "New Product",
};

export default async function NewProductPage() {
  await requireAdmin();

  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, code: true },
  });

  return (
    <div>
      <div className="adm-breadcrumb">
        <Link href="/admin/products">Products</Link>
        <span>/</span>
        <span>New</span>
      </div>
      <div className="adm-head">
        <div>
          <div className="adm-kicker">01 · Catalog</div>
          <h1 className="adm-title">New Product</h1>
          <p className="adm-subtitle">Create a new ready-made website listing and configure its 3 package tiers.</p>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="adm-alert adm-alert--err">
          <span>
            You must create at least one category before adding a product.{" "}
            <Link href="/admin/categories" className="adm-link">
              Manage categories →
            </Link>
          </span>
        </div>
      ) : (
        <ProductEditorForm categories={categories} />
      )}
    </div>
  );
}
