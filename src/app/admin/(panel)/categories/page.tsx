import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { CategoriesManager } from "@/components/admin/CategoriesManager";

export const metadata = {
  title: "Categories",
};

export default async function AdminCategoriesPage() {
  await requireAdmin();

  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: true } },
    },
  });

  return (
    <div>
      <div className="adm-head">
        <div>
          <div className="adm-kicker">02 · Taxonomy</div>
          <h1 className="adm-title">Categories</h1>
          <p className="adm-subtitle">
            Organize marketplace listings by industry and display order. Categories with products cannot be deleted.
          </p>
        </div>
      </div>

      <CategoriesManager
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          code: c.code,
          description: c.description,
          sortOrder: c.sortOrder,
          productCount: c._count.products,
        }))}
      />
    </div>
  );
}
