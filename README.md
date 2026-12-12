# PRO1. — Premium Website Marketplace & Digital Development Studio

An experimental digital design studio and functional website marketplace built with **Next.js 16 (App Router)**, **React 19**, **Prisma 7 (SQLite / libSQL)**, **Three.js**, **GSAP + ScrollTrigger**, **Lenis**, and **Stripe Checkout**.

## Brand Design System

- **Charcoal**: `#1E1E1E` — primary surfaces, cards, navigation & footer
- **Sand**: `#D8CBB3` — headings, primary copy, hairline structural borders
- **Electric Blue**: `#2F6BFF` — primary CTAs, active indicators, interactive highlights & dither explosions
- **Typography**: `Space Grotesk` (display/headings), `Inter` (body/UI), `IBM Plex Mono` (technical metadata, indices, pricing)

## Quick Start

1. Copy `.env.example` to `.env` and fill in your values (`AUTH_SECRET`, Stripe keys, SMTP, etc.).
2. Install dependencies & set up the database:

```bash
npm install
npm run db:setup
```

This creates the SQLite database (`dev.db`), seeds 10 categories and 14 ready-made websites (each with 3 package tiers and interactive live demos), and creates the initial admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

3. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Key Routes

- `/` — 9-section art-directed landing experience (3D WebGL hero, dither particle explosions, filterable collection, before/after wireframe-to-UI showcase, 4-step animated timeline, exploded 3D custom development section & inquiry form, asymmetric studio pillars, interactive dither CTA)
- `/websites` — Full searchable, filterable, sortable website marketplace
- `/websites/[slug]` — Product details with embedded responsive live demo (Desktop/Tablet/Mobile), screenshots, tech stack, package selector, and related websites
- `/demo/[slug]` — Interactive live demo websites (8 distinct layout variants)
- `/checkout` — Guest or account checkout backed by real Stripe Checkout Sessions (never simulated)
- `/checkout/success` — Server-verified order status & download delivery unlocked strictly via Stripe webhook confirmation (`/api/webhooks/stripe`)
- `/contact` — General inquiry form, Custom Website Project request form, direct email, and optional WhatsApp link
- `/how-it-works` & `/about` — Studio workflow, package inclusions, FAQs & philosophy
- `/account` — Optional customer portal for viewing verified orders & downloads
- `/admin` — Role-protected Admin Dashboard (KPIs, 30-day revenue chart, product/media/package CRUD, categories, read-only payment status orders with fulfillment tracking, customers, custom project requests, contact messages)

## Enabling Live Payments (Stripe)

Set in `.env`:

```env
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STORE_CURRENCY="eur"
```

Forward webhooks locally with the Stripe CLI:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Checkout intentionally refuses to simulate fake payments when Stripe keys are absent.

## Creating Additional Admin Users

```bash
npm run admin:create -- you@domain.com "your-strong-password"
```
