"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { saveProductAction, type ProductFormState } from "@/app/admin/(panel)/products/actions";

export type CategoryOption = {
  id: string;
  name: string;
  code: string | null;
};

export type PackageData = {
  tier: "STARTER" | "PROFESSIONAL" | "COMPLETE";
  name: string;
  price: number; // cents
  inclusions: string[];
  active: boolean;
};

export type ProductEditorData = {
  id?: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  categoryId: string;
  status: string;
  featured: boolean;
  showcase: boolean;
  sortOrder: number;
  accent: string;
  layout: number;
  pages: number;
  demoUrl: string;
  previewImage: string | null;
  screenshots: string[];
  features: string[];
  technologies: string[];
  responsiveInfo: string;
  deliveryFile: string | null;
  deliveryInstructions: string;
  updatedAt?: string;
  packages: PackageData[];
};

const LAYOUT_OPTIONS = [
  { value: 0, label: "0 — Editorial Hero" },
  { value: 1, label: "1 — Structured Grid" },
  { value: 2, label: "2 — Storefront" },
  { value: 3, label: "3 — Real Estate / Listings" },
  { value: 4, label: "4 — SaaS / Product" },
  { value: 5, label: "5 — Magazine / Editorial" },
  { value: 6, label: "6 — Hospitality / Atmospheric" },
  { value: 7, label: "7 — Portfolio Mosaic" },
];

const TIER_DEFAULTS: Record<"STARTER" | "PROFESSIONAL" | "COMPLETE", { label: string; defaultName: string; defaultPrice: string; defaultInclusions: string }> = {
  STARTER: {
    label: "Tier 01 · STARTER",
    defaultName: "Template License",
    defaultPrice: "189",
    defaultInclusions: "Complete source files\nSetup documentation\nSingle-domain license\n6 months of updates",
  },
  PROFESSIONAL: {
    label: "Tier 02 · PROFESSIONAL",
    defaultName: "Launch Package",
    defaultPrice: "490",
    defaultInclusions: "Everything in Template License\nDeployment & hosting setup\nYour branding: logo, colours, fonts\nContent population (up to 5 pages)\n30 days of support",
  },
  COMPLETE: {
    label: "Tier 03 · COMPLETE",
    defaultName: "Studio Package",
    defaultPrice: "1200",
    defaultInclusions: "Everything in Launch Package\nCustom design adjustments\nSEO & analytics setup\nUp to 3 revision rounds\n90 days priority support",
  },
};

function centsToEurosInput(cents: number) {
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

const initialState: ProductFormState = {};

export function ProductEditorForm({
  product,
  categories,
  justCreated = false,
}: {
  product?: ProductEditorData;
  categories: CategoryOption[];
  justCreated?: boolean;
}) {
  const [state, action, pending] = useActionState(saveProductAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  const [accent, setAccent] = useState(product?.accent || "#2F6BFF");
  const [keptScreenshots, setKeptScreenshots] = useState<string[]>(product?.screenshots ?? []);
  const [removePreview, setRemovePreview] = useState(false);
  const [removeDeliverable, setRemoveDeliverable] = useState(false);

  const shotsKey = (product?.screenshots ?? []).join("|");

  // Sync media state after a successful server revalidation
  useEffect(() => {
    setKeptScreenshots(shotsKey ? shotsKey.split("|") : []);
    setRemovePreview(false);
    setRemoveDeliverable(false);
    if (formRef.current) {
      const fileInputs = formRef.current.querySelectorAll<HTMLInputElement>('input[type="file"]');
      fileInputs.forEach((input) => {
        input.value = "";
      });
    }
  }, [product?.updatedAt, product?.previewImage, product?.deliveryFile, shotsKey]);

  const isEdit = Boolean(product?.id);
  const versionParam = product?.updatedAt ? `?v=${new Date(product.updatedAt).getTime().toString(36)}` : "";
  const currentPreviewSrc =
    product?.previewImage && !removePreview
      ? product.previewImage
      : product?.slug
        ? `/mockups/${product.slug}${versionParam}`
        : null;

  const pkgByTier = (tier: "STARTER" | "PROFESSIONAL" | "COMPLETE") =>
    product?.packages.find((p) => p.tier === tier);

  const fe = state.fieldErrors ?? {};

  return (
    <form ref={formRef} action={action} className="adm-stack">
      {product?.id ? <input type="hidden" name="id" value={product.id} /> : null}
      {removePreview ? <input type="hidden" name="removePreviewImage" value="1" /> : null}
      {removeDeliverable ? <input type="hidden" name="removeDeliverable" value="1" /> : null}
      {keptScreenshots.map((url) => (
        <input key={url} type="hidden" name="keepScreenshots" value={url} />
      ))}

      {justCreated && !state.error && !state.ok ? (
        <div className="adm-alert adm-alert--ok" role="status">
          <span>Product created. You can continue editing details, media, or packages below.</span>
        </div>
      ) : null}

      {state.ok && state.message ? (
        <div className="adm-alert adm-alert--ok" role="status">
          <span>{state.message}</span>
        </div>
      ) : null}

      {state.error ? (
        <div className="adm-alert adm-alert--err" role="alert">
          <span>{state.error}</span>
        </div>
      ) : null}

      {/* Core Information */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2 className="adm-panel-title">01 · Core Details</h2>
          <span className="adm-panel-meta">Identity, taxonomy & visibility</span>
        </div>
        <div className="adm-panel-body">
          <div className="adm-form-grid">
            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-name">
                Product Name <span>Required</span>
              </label>
              <input
                id="prod-name"
                name="name"
                type="text"
                required
                defaultValue={product?.name ?? ""}
                placeholder="Meridian"
                className="adm-input"
              />
              {fe.name ? <span className="adm-error">{fe.name}</span> : null}
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-slug">
                URL Slug <span>Auto from name if blank</span>
              </label>
              <input
                id="prod-slug"
                name="slug"
                type="text"
                defaultValue={product?.slug ?? ""}
                placeholder="meridian"
                className="adm-input adm-input--mono"
              />
              {fe.slug ? <span className="adm-error">{fe.slug}</span> : null}
            </div>

            <div className="adm-field adm-span-2">
              <label className="adm-label" htmlFor="prod-tagline">
                Tagline <span>Required</span>
              </label>
              <input
                id="prod-tagline"
                name="tagline"
                type="text"
                required
                defaultValue={product?.tagline ?? ""}
                placeholder="Consulting built on clarity"
                className="adm-input"
              />
              {fe.tagline ? <span className="adm-error">{fe.tagline}</span> : null}
            </div>

            <div className="adm-field adm-span-2">
              <label className="adm-label" htmlFor="prod-desc">
                Description <span>Required</span>
              </label>
              <textarea
                id="prod-desc"
                name="description"
                required
                rows={4}
                defaultValue={product?.description ?? ""}
                placeholder="Editorial description of the website design, structure, and ideal client…"
                className="adm-textarea"
              />
              {fe.description ? <span className="adm-error">{fe.description}</span> : null}
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-cat">
                Category <span>Required</span>
              </label>
              <select
                id="prod-cat"
                name="categoryId"
                required
                defaultValue={product?.categoryId ?? categories[0]?.id ?? ""}
                className="adm-select"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code ? `[${c.code}] ` : ""}
                    {c.name}
                  </option>
                ))}
              </select>
              {fe.categoryId ? <span className="adm-error">{fe.categoryId}</span> : null}
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-status">
                Status
              </label>
              <select
                id="prod-status"
                name="status"
                defaultValue={product?.status ?? "DRAFT"}
                className="adm-select"
              >
                <option value="DRAFT">DRAFT — Hidden from storefront</option>
                <option value="PUBLISHED">PUBLISHED — Live on marketplace</option>
                <option value="ARCHIVED">ARCHIVED — Delisted</option>
              </select>
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-sort">
                Sort Order
              </label>
              <input
                id="prod-sort"
                name="sortOrder"
                type="number"
                defaultValue={product?.sortOrder ?? 0}
                className="adm-input adm-input--mono"
              />
              <span className="adm-help">Lower numbers appear earlier in catalog listings.</span>
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-pages">
                Pages Included
              </label>
              <input
                id="prod-pages"
                name="pages"
                type="number"
                min={1}
                max={500}
                defaultValue={product?.pages ?? 5}
                className="adm-input adm-input--mono"
              />
              {fe.pages ? <span className="adm-error">{fe.pages}</span> : null}
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-accent">
                Accent Color (Hex)
              </label>
              <div className="adm-color-row">
                <input
                  type="color"
                  aria-label="Pick accent color"
                  value={/^#[0-9a-fA-F]{6}$/.test(accent) ? accent : "#2F6BFF"}
                  onChange={(e) => setAccent(e.target.value.toUpperCase())}
                  className="adm-color-swatch"
                />
                <input
                  id="prod-accent"
                  name="accent"
                  type="text"
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  placeholder="#2F6BFF"
                  className="adm-input adm-input--mono"
                />
              </div>
              {fe.accent ? <span className="adm-error">{fe.accent}</span> : null}
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-layout">
                Procedural Preview Layout (0–7)
              </label>
              <select
                id="prod-layout"
                name="layout"
                defaultValue={String(product?.layout ?? 0)}
                className="adm-select"
              >
                {LAYOUT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="adm-field adm-span-2">
              <label className="adm-label" htmlFor="prod-demo">
                Live Demo URL <span>Optional</span>
              </label>
              <input
                id="prod-demo"
                name="demoUrl"
                type="text"
                defaultValue={product?.demoUrl ?? ""}
                placeholder="https://demo.pro1.studio/meridian"
                className="adm-input adm-input--mono"
              />
              {fe.demoUrl ? <span className="adm-error">{fe.demoUrl}</span> : null}
            </div>

            <div className="adm-field adm-span-2">
              <span className="adm-label">Merchandising Flags</span>
              <div className="adm-check-row">
                <label className="adm-check">
                  <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} />
                  <span>Featured on homepage &amp; catalog</span>
                </label>
                <label className="adm-check">
                  <input type="checkbox" name="showcase" defaultChecked={product?.showcase ?? false} />
                  <span>Include in showcase reel</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Media & Screenshots */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2 className="adm-panel-title">02 · Preview &amp; Screenshots</h2>
          <span className="adm-panel-meta">PNG, JPG, WEBP, AVIF, GIF · Max 8 MB each</span>
        </div>
        <div className="adm-panel-body">
          <div className="adm-form-grid">
            <div className="adm-field">
              <span className="adm-label">
                Current Preview{" "}
                <span>
                  {product?.previewImage && !removePreview
                    ? "Uploaded image"
                    : product?.slug
                      ? "Procedural mockup fallback"
                      : "Generated on save"}
                </span>
              </span>
              <div className="adm-preview-box">
                {currentPreviewSrc ? (
                  <img src={currentPreviewSrc} alt={product?.name || "Preview"} />
                ) : (
                  <span className="adm-mono adm-dim">Procedural preview renders once saved</span>
                )}
              </div>
            </div>

            <div className="adm-stack" style={{ gap: 12 }}>
              <div className="adm-field">
                <label className="adm-label" htmlFor="prod-preview-file">
                  Upload Preview Image
                </label>
                <input
                  id="prod-preview-file"
                  name="previewImageFile"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                  className="adm-file-input"
                />
                <span className="adm-help">
                  Replaces any existing uploaded preview. Leave empty to keep current preview or procedural mockup.
                </span>
              </div>

              {product?.previewImage ? (
                <div className="adm-actions">
                  <span className="adm-mono adm-dim">{product.previewImage}</span>
                  <button
                    type="button"
                    className={`adm-btn adm-btn--sm ${removePreview ? "adm-btn--primary" : "adm-btn--danger"}`}
                    onClick={() => setRemovePreview((v) => !v)}
                  >
                    {removePreview ? "Undo remove preview" : "Remove uploaded preview"}
                  </button>
                </div>
              ) : null}
            </div>

            <div className="adm-field adm-span-2" style={{ paddingTop: 8, borderTop: "1px solid var(--adm-border-subtle)" }}>
              <label className="adm-label" htmlFor="prod-shots">
                Gallery Screenshots <span>{keptScreenshots.length} kept</span>
              </label>

              {keptScreenshots.length > 0 ? (
                <div className="adm-shot-grid" style={{ marginBottom: 10 }}>
                  {keptScreenshots.map((url, idx) => (
                    <div key={url} className="adm-shot-card">
                      <img src={url} alt={`Screenshot ${idx + 1}`} />
                      <div className="adm-shot-card-bar">
                        <span>#{idx + 1}</span>
                        <button
                          type="button"
                          className="adm-btn adm-btn--danger adm-btn--xs"
                          onClick={() => setKeptScreenshots((prev) => prev.filter((u) => u !== url))}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="adm-help" style={{ margin: "0 0 8px" }}>
                  No screenshots uploaded yet.
                </p>
              )}

              <input
                id="prod-shots"
                name="screenshotFiles"
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                className="adm-file-input"
              />
              <span className="adm-help">Select one or more images to append to the screenshots gallery.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications & Deliverable */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2 className="adm-panel-title">03 · Specifications &amp; Deliverable</h2>
          <span className="adm-panel-meta">Features, stack &amp; private purchase download</span>
        </div>
        <div className="adm-panel-body">
          <div className="adm-form-grid">
            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-features">
                Features <span>One per line</span>
              </label>
              <textarea
                id="prod-features"
                name="features"
                rows={6}
                defaultValue={(product?.features ?? []).join("\n")}
                placeholder={"Case study templates\nService pages with FAQs\nLead capture form"}
                className="adm-textarea adm-textarea--mono"
              />
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-tech">
                Technologies <span>One per line</span>
              </label>
              <textarea
                id="prod-tech"
                name="technologies"
                rows={6}
                defaultValue={(product?.technologies ?? ["Next.js", "TypeScript", "CSS"]).join("\n")}
                placeholder={"Next.js\nTypeScript\nCSS"}
                className="adm-textarea adm-textarea--mono"
              />
            </div>

            <div className="adm-field adm-span-2">
              <label className="adm-label" htmlFor="prod-responsive">
                Responsive Info <span>Optional</span>
              </label>
              <input
                id="prod-responsive"
                name="responsiveInfo"
                type="text"
                defaultValue={product?.responsiveInfo ?? ""}
                placeholder="Fluid layouts verified from 360px mobile to 4K desktop displays."
                className="adm-input"
              />
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-deliverable">
                Private Deliverable File <span>ZIP, PDF, RAR, 7Z, TAR, GZ</span>
              </label>
              <input
                id="prod-deliverable"
                name="deliverableFile"
                type="file"
                accept=".zip,.pdf,.rar,.7z,.tar,.gz"
                className="adm-file-input"
              />
              {product?.deliveryFile ? (
                <div className="adm-actions" style={{ marginTop: 6 }}>
                  <span className="adm-badge adm-badge--ok">
                    Key: {removeDeliverable ? "(will be removed)" : product.deliveryFile}
                  </span>
                  <button
                    type="button"
                    className={`adm-btn adm-btn--xs ${removeDeliverable ? "adm-btn--primary" : "adm-btn--danger"}`}
                    onClick={() => setRemoveDeliverable((v) => !v)}
                  >
                    {removeDeliverable ? "Undo remove" : "Remove file"}
                  </button>
                </div>
              ) : (
                <span className="adm-help">Served strictly to verified paid orders.</span>
              )}
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="prod-delivery-notes">
                Delivery Instructions <span>Shown to buyers</span>
              </label>
              <textarea
                id="prod-delivery-notes"
                name="deliveryInstructions"
                rows={4}
                defaultValue={product?.deliveryInstructions ?? ""}
                placeholder="Unzip the archive and follow README.md to deploy in under 10 minutes."
                className="adm-textarea"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Packages */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2 className="adm-panel-title">04 · Package Tiers</h2>
          <span className="adm-panel-meta">Prices entered in EUR (stored in integer cents)</span>
        </div>
        <div className="adm-panel-body">
          <div className="adm-pkg-grid">
            {(["STARTER", "PROFESSIONAL", "COMPLETE"] as const).map((tier) => {
              const existingPkg = pkgByTier(tier);
              const def = TIER_DEFAULTS[tier];
              return (
                <div key={tier} className="adm-pkg-card">
                  <div className="adm-pkg-head">
                    <span className="adm-pkg-tier">{def.label}</span>
                    <label className="adm-check">
                      <input
                        type="checkbox"
                        name={`pkg_${tier}_active`}
                        defaultChecked={existingPkg ? existingPkg.active : true}
                      />
                      <span className="adm-mono">Active</span>
                    </label>
                  </div>

                  <div className="adm-field">
                    <label className="adm-label" htmlFor={`pkg-${tier}-name`}>
                      Package Name
                    </label>
                    <input
                      id={`pkg-${tier}-name`}
                      name={`pkg_${tier}_name`}
                      type="text"
                      required
                      defaultValue={existingPkg?.name ?? def.defaultName}
                      className="adm-input"
                    />
                  </div>

                  <div className="adm-field">
                    <label className="adm-label" htmlFor={`pkg-${tier}-price`}>
                      Price (EUR)
                    </label>
                    <input
                      id={`pkg-${tier}-price`}
                      name={`pkg_${tier}_price`}
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      defaultValue={
                        existingPkg ? centsToEurosInput(existingPkg.price) : def.defaultPrice
                      }
                      className="adm-input adm-input--mono"
                    />
                  </div>

                  <div className="adm-field">
                    <label className="adm-label" htmlFor={`pkg-${tier}-inc`}>
                      Inclusions <span>One per line</span>
                    </label>
                    <textarea
                      id={`pkg-${tier}-inc`}
                      name={`pkg_${tier}_inclusions`}
                      rows={5}
                      defaultValue={
                        existingPkg ? existingPkg.inclusions.join("\n") : def.defaultInclusions
                      }
                      className="adm-textarea adm-textarea--mono"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sticky / Bottom Submit Bar */}
      <div className="adm-actions" style={{ justifyContent: "space-between", paddingTop: 4 }}>
        <Link href="/admin/products" className="adm-btn adm-btn--ghost">
          ← Back to Products
        </Link>
        <div className="adm-actions">
          {isEdit && product?.slug ? (
            <Link
              href={`/websites/${product.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn"
            >
              View public page ↗
            </Link>
          ) : null}
          <button type="submit" className="adm-btn adm-btn--primary" disabled={pending}>
            {pending ? "Saving…" : isEdit ? "Save Product" : "Create Product"}
          </button>
        </div>
      </div>
    </form>
  );
}
