"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Magnetic } from "./Magnetic";
import { triggerDitherExplosion } from "./DitherCanvas";

export function FinalCtaSection() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let tx = 0.52;
    let ty = 0.5;
    let mx = 0.52;
    let my = 0.5;
    let t = 0;

    const resize = () => {
      canvas.width = Math.max(1, Math.floor(section.clientWidth / 7));
      canvas.height = Math.max(1, Math.floor(section.clientHeight / 7));
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      tx = (e.clientX - rect.left) / rect.width;
      ty = (e.clientY - rect.top) / rect.height;
    };
    section.addEventListener("pointermove", onMove, { passive: true });

    const bayer = [
      0, 8, 2, 10,
      12, 4, 14, 6,
      3, 11, 1, 9,
      15, 7, 13, 5,
    ];

    const render = () => {
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = mx * w;
      const cy = my * h;
      const maxR = Math.max(w, h) * 0.56;

      for (let y = 0; y < h; y += 2) {
        for (let x = 0; x < w; x += 2) {
          const dx = x - cx;
          const dy = y - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const ripple = Math.sin(dist * 0.09 - t * 1.4) * 0.08;
          const intensity = Math.max(0, 1 - dist / maxR + ripple) * 0.44;
          const threshold = bayer[((y / 2) % 4) * 4 + ((x / 2) % 4)] / 16;
          if (intensity > threshold) {
            ctx.fillStyle = intensity > 0.28 ? "#2F6BFF" : "rgba(216, 203, 179, 0.28)";
            ctx.fillRect(x, y, 2, 2);
          }
        }
      }

      if (!reduced) {
        t += 0.022;
        raf = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      section.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="section closing-cta"
      aria-label="Get started"
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (!target.closest("a, button")) triggerDitherExplosion(e.clientX, e.clientY, "md");
      }}
    >
      <canvas ref={canvasRef} className="closing-dither" aria-hidden="true" />

      <div className="container closing-inner">
        <h2 className="display-xl closing-title">
          Let&apos;s Build Something
          <br />
          Exceptional<span className="blue">.</span>
        </h2>

        <div className="closing-row">
          <p className="lede">
            Whether you need a website today or have an idea that needs to be brought to life, we&apos;re ready to make
            it happen.
          </p>

          <div className="flex gap-s wrap">
            <Magnetic>
              <Link href="/websites" className="btn btn--primary" data-dither="lg">
                Explore Websites <span className="btn-arrow">→</span>
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/contact" className="btn" data-dither="md">
                Talk to Our Team
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
