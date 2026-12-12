import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const db = new PrismaClient({
  adapter: new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db", authToken: process.env.DATABASE_AUTH_TOKEN || undefined }),
});

const categories = [
  { name: "Business Websites", slug: "business", code: "BUS", description: "Corporate, consulting and service-business sites." },
  { name: "Portfolio Websites", slug: "portfolio", code: "PRT", description: "Showcases for creatives, studios and freelancers." },
  { name: "E-commerce Websites", slug: "e-commerce", code: "ECM", description: "Storefronts engineered to convert." },
  { name: "Real Estate Websites", slug: "real-estate", code: "EST", description: "Listings, agents and property search." },
  { name: "Restaurant Websites", slug: "restaurant", code: "RST", description: "Menus, reservations and atmosphere." },
  { name: "Agency Websites", slug: "agency", code: "AGY", description: "Studios and agencies with something to say." },
  { name: "Landing Pages", slug: "landing-pages", code: "LND", description: "Single-page launches built for one action." },
  { name: "Blog & Magazine Websites", slug: "blog-magazine", code: "MAG", description: "Editorial layouts for long-form content." },
  { name: "SaaS Websites", slug: "saas", code: "SAS", description: "Product marketing for software companies." },
  { name: "Educational Websites", slug: "education", code: "EDU", description: "Courses, academies and learning platforms." },
];

type Seed = {
  name: string;
  slug: string;
  cat: string;
  tagline: string;
  description: string;
  layout: number;
  accent: string;
  base: number; // euros
  featured?: boolean;
  showcase?: boolean;
  pages: number;
  features: string[];
  tech?: string[];
};

const products: Seed[] = [
  {
    name: "Meridian", slug: "meridian", cat: "business", layout: 0, accent: "#2F6BFF", base: 189, featured: true, showcase: true, pages: 8,
    tagline: "Consulting built on clarity",
    description: "An editorial consulting site with oversized typography, case-study storytelling and a lead-capture flow tuned for B2B decision makers.",
    features: ["Case study templates", "Service pages with FAQs", "Team & leadership grid", "Lead capture with qualification", "Insights / blog module", "Careers page"],
  },
  {
    name: "Atelier Nord", slug: "atelier-nord", cat: "portfolio", layout: 7, accent: "#C8553D", base: 149, featured: true, showcase: true, pages: 6,
    tagline: "Work that speaks quietly",
    description: "A restrained portfolio for architects and designers. Mosaic project index, full-bleed project stories and a whisper-quiet interface.",
    features: ["Mosaic project index", "Full-bleed project stories", "Filterable work archive", "Press & awards list", "Contact with project brief"],
  },
  {
    name: "Fieldhouse Supply", slug: "fieldhouse-supply", cat: "e-commerce", layout: 2, accent: "#2F6BFF", base: 290, featured: true, showcase: true, pages: 12,
    tagline: "Objects for slower living",
    description: "A complete storefront for lifestyle and homeware brands with editorial product pages, quick-add cart and story-driven collections.",
    features: ["Product & collection templates", "Quick-add slide-out cart", "Editorial lookbooks", "Size & variant selectors", "Reviews module", "Stripe / Shopify-ready checkout"],
    tech: ["Next.js", "TypeScript", "Stripe", "Headless CMS"],
  },
  {
    name: "Keystone Estates", slug: "keystone-estates", cat: "real-estate", layout: 3, accent: "#C9A86A", base: 260, featured: true, showcase: true, pages: 10,
    tagline: "Find a place worth staying",
    description: "Property search, listing detail pages with galleries and floor plans, agent profiles and valuation lead forms.",
    features: ["Advanced property search", "Listing galleries & floor plans", "Map integration ready", "Agent profiles", "Valuation request form", "Saved listings"],
  },
  {
    name: "Ember & Salt", slug: "ember-and-salt", cat: "restaurant", layout: 6, accent: "#D9572B", base: 139, featured: true, pages: 6,
    tagline: "Fire, salt and good company",
    description: "Atmospheric restaurant site with seasonal menus, reservations, private dining enquiries and a gallery that smells like woodsmoke.",
    features: ["Seasonal menu manager", "Reservation widget slot", "Private dining enquiries", "Events calendar", "Gallery", "Opening hours & map"],
  },
  {
    name: "Signal/Noise", slug: "signal-noise", cat: "agency", layout: 0, accent: "#2F6BFF", base: 240, featured: true, showcase: true, pages: 9,
    tagline: "Brands with a pulse",
    description: "A kinetic agency site with scroll-driven case studies, capability matrices and a manifesto page that actually gets read.",
    features: ["Scroll-driven case studies", "Capabilities matrix", "Manifesto page", "Team & culture", "Awards ticker", "New business form"],
  },
  {
    name: "Launchpad Zero", slug: "launchpad-zero", cat: "landing-pages", layout: 4, accent: "#2F6BFF", base: 99, featured: true, pages: 1,
    tagline: "Ship the page, not the excuses",
    description: "A high-converting single-page launch template with waitlist capture, feature storytelling, pricing and social proof.",
    features: ["Waitlist / email capture", "Feature storytelling blocks", "Pricing table", "Testimonials", "FAQ accordion", "Analytics-ready events"],
  },
  {
    name: "The Margin", slug: "the-margin", cat: "blog-magazine", layout: 5, accent: "#B23A48", base: 169, featured: true, pages: 8,
    tagline: "Long reads for short attention spans",
    description: "An editorial magazine with issue-based navigation, beautiful long-form article layouts and newsletter monetisation.",
    features: ["Issue-based navigation", "Long-form article layout", "Author pages", "Newsletter & paywall slots", "Tag archives", "Reading progress"],
  },
  {
    name: "Vectorflow", slug: "vectorflow", cat: "saas", layout: 4, accent: "#2F6BFF", base: 220, featured: true, showcase: true, pages: 10,
    tagline: "Pipelines that think ahead",
    description: "SaaS marketing site with product tours, pricing, changelog, docs landing and integrations directory.",
    features: ["Interactive product tour", "Pricing with plan comparison", "Changelog", "Integrations directory", "Docs landing", "Customer stories"],
  },
  {
    name: "Lumen Academy", slug: "lumen-academy", cat: "education", layout: 1, accent: "#2E8B6E", base: 199, featured: true, pages: 9,
    tagline: "Learning, beautifully structured",
    description: "Course catalogue, instructor profiles, curriculum pages and enrolment flows for schools and online academies.",
    features: ["Course catalogue & filters", "Curriculum pages", "Instructor profiles", "Enrolment flow", "Events & open days", "Student testimonials"],
  },
  {
    name: "Northbank Capital", slug: "northbank-capital", cat: "business", layout: 1, accent: "#2F6BFF", base: 210, pages: 7,
    tagline: "Capital with conviction",
    description: "A composed, trust-first site for investment firms and advisories with portfolio listings and investor relations.",
    features: ["Portfolio companies grid", "Investor relations", "Team bios", "News & reports", "Secure contact"],
  },
  {
    name: "Studio Halftone", slug: "studio-halftone", cat: "portfolio", layout: 7, accent: "#2F6BFF", base: 159, pages: 5,
    tagline: "A practice in dots and depth",
    description: "Experimental portfolio with halftone imagery, cursor-reactive project previews and a brutalist-lite index.",
    features: ["Cursor-reactive previews", "Project index", "Halftone image treatment", "About & clients", "Contact"],
  },
  {
    name: "Common Goods", slug: "common-goods", cat: "e-commerce", layout: 2, accent: "#3D6B4F", base: 260, pages: 11,
    tagline: "Everyday essentials, honestly made",
    description: "A sustainable-brand storefront with impact reporting, subscriptions-ready product pages and a transparent supply story.",
    features: ["Subscription-ready PDPs", "Impact reporting page", "Bundles", "Store locator", "Reviews", "Journal"],
    tech: ["Next.js", "TypeScript", "Stripe", "Headless CMS"],
  },
  {
    name: "Pulse Health", slug: "pulse-health", cat: "landing-pages", layout: 1, accent: "#2F6BFF", base: 119, pages: 1,
    tagline: "Care that feels human",
    description: "Warm, accessible landing page for clinics and health startups with appointment CTA, services and trust signals.",
    features: ["Appointment CTA", "Services overview", "Practitioner cards", "Insurance & trust badges", "FAQ", "WCAG-minded contrast"],
  },
];

const tiers = (base: number) => [
  {
    tier: "STARTER",
    name: "Template License",
    price: base * 100,
    inclusions: ["Complete source files", "Setup documentation", "Single-domain license", "6 months of updates"],
  },
  {
    tier: "PROFESSIONAL",
    name: "Launch Package",
    price: Math.round(base * 2.6) * 100,
    inclusions: [
      "Everything in Template License",
      "Deployment & hosting setup",
      "Your branding: logo, colours, fonts",
      "Content population (up to 5 pages)",
      "30 days of support",
    ],
  },
  {
    tier: "COMPLETE",
    name: "Studio Package",
    price: Math.round(base * 6.5) * 100,
    inclusions: [
      "Everything in Launch Package",
      "Custom design adjustments",
      "SEO & analytics setup",
      "Up to 3 revision rounds",
      "90 days priority support",
    ],
  },
];

async function main() {
  for (const [i, c] of categories.entries()) {
    await db.category.upsert({ where: { slug: c.slug }, update: { ...c, sortOrder: i }, create: { ...c, sortOrder: i } });
  }
  const cats = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c.id]));

  for (const [i, p] of products.entries()) {
    const data = {
      name: p.name,
      tagline: p.tagline,
      description: p.description,
      status: "PUBLISHED",
      featured: !!p.featured,
      showcase: !!p.showcase,
      sortOrder: i,
      accent: p.accent,
      layout: p.layout,
      pages: p.pages,
      demoUrl: `/demo/${p.slug}`,
      screenshots: JSON.stringify([]),
      features: JSON.stringify(p.features),
      technologies: JSON.stringify(p.tech ?? ["Next.js", "TypeScript", "CSS Modules", "GSAP"]),
      responsiveInfo: "Designed mobile-first with dedicated layouts for phones, tablets, laptops and large displays. Tested on Safari, Chrome, Firefox and Edge.",
      deliveryInstructions:
        "Your download contains the full source code and a README with setup steps. For Launch and Studio packages our team will contact you within one business day to schedule onboarding.",
      categoryId: cats[p.cat],
    };
    const product = await db.product.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });
    for (const t of tiers(p.base)) {
      await db.package.upsert({
        where: { productId_tier: { productId: product.id, tier: t.tier } },
        update: { name: t.name, price: t.price, inclusions: JSON.stringify(t.inclusions) },
        create: { productId: product.id, tier: t.tier, name: t.name, price: t.price, inclusions: JSON.stringify(t.inclusions) },
      });
    }
  }

  const email = (process.env.ADMIN_EMAIL || "admin@pro1.studio").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (password && password.length >= 8) {
    const passwordHash = await bcrypt.hash(password, 12);
    await db.user.upsert({
      where: { email },
      update: { role: "ADMIN", passwordHash },
      create: { email, name: "Studio Admin", role: "ADMIN", passwordHash },
    });
    console.log(`Admin ready: ${email}`);
  } else {
    console.warn("ADMIN_PASSWORD not set (or < 8 chars) — skipped admin user creation.");
  }

  console.log(`Seeded ${categories.length} categories and ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
