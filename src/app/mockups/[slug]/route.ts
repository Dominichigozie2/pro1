import { db } from "@/lib/db";
import { mockupSVG } from "@/lib/mockup";

// Procedural product previews: /mockups/<slug>?page=0..3
export async function GET(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const url = new URL(req.url);
  const page = Math.max(0, Math.min(6, Number(url.searchParams.get("page") ?? 0) || 0));

  const product = await db.product.findUnique({
    where: { slug },
    select: { name: true, tagline: true, accent: true, layout: true, category: { select: { name: true } } },
  });

  // Unknown slugs still get a neutral studio mockup (used by decorative visuals)
  const svg = mockupSVG({
    name: product?.name ?? slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    tagline: product?.tagline,
    category: product?.category.name,
    accent: product?.accent,
    layout: product?.layout,
    seed: slug,
    page,
  });

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}
