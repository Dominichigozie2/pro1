"use client";

import { useState } from "react";
import Link from "next/link";

type ViewportMode = "desktop" | "tablet" | "mobile";

export function ProductPreviewViewer({
  slug,
  name,
  preview,
  screenshots,
  demoUrl,
}: {
  slug: string;
  name: string;
  preview: string;
  screenshots: string[];
  demoUrl: string | null;
}) {
  const isInternalDemo = !demoUrl || demoUrl.startsWith("/");
  const embedSrc = isInternalDemo ? `${demoUrl || `/demo/${slug}`}?embed=1` : null;
  const externalDemo = demoUrl || `/demo/${slug}`;

  const gallery = screenshots.length > 0
    ? [preview, ...screenshots]
    : [preview, `/mockups/${slug}?page=1`, `/mockups/${slug}?page=2`, `/mockups/${slug}?page=3`];

  const [mode, setMode] = useState<"demo" | "gallery">(embedSrc ? "demo" : "gallery");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [activeImg, setActiveImg] = useState(0);

  return (
    <div className="pdp-viewer">
      <div className="pdp-viewer-bar">
        <div className="flex gap-s wrap">
          {embedSrc && (
            <button
              type="button"
              className="chip"
              aria-pressed={mode === "demo"}
              onClick={() => setMode("demo")}
            >
              Interactive Live Demo
            </button>
          )}
          <button
            type="button"
            className="chip"
            aria-pressed={mode === "gallery"}
            onClick={() => setMode("gallery")}
          >
            Screenshots ({gallery.length})
          </button>
        </div>

        <div className="flex gap-s wrap" style={{ alignItems: "center" }}>
          {mode === "demo" && (
            <div className="flex gap-s" role="group" aria-label="Viewport size">
              {(["desktop", "tablet", "mobile"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  className="chip"
                  aria-pressed={viewport === v}
                  onClick={() => setViewport(v)}
                >
                  {v}
                </button>
              ))}
            </div>
          )}

          <Link
            href={externalDemo}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--primary btn--sm"
            data-dither="sm"
          >
            Open Fullscreen Demo <span className="btn-arrow">↗</span>
          </Link>
        </div>
      </div>

      <div className="pdp-stage">
        {mode === "demo" && embedSrc ? (
          <div className={`pdp-frame pdp-frame--${viewport}`}>
            <iframe
              src={embedSrc}
              title={`${name} interactive live demo`}
              loading="eager"
            />
          </div>
        ) : (
          <div className="pdp-frame pdp-frame--desktop">
            <img src={gallery[activeImg] ?? preview} alt={`${name} screenshot ${activeImg + 1}`} />
          </div>
        )}
      </div>

      {mode === "gallery" && gallery.length > 1 && (
        <div className="pdp-thumbs">
          {gallery.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              className={`pdp-thumb ${i === activeImg ? "is-active" : ""}`}
              onClick={() => setActiveImg(i)}
              aria-label={`View screenshot ${i + 1}`}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
