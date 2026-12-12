"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  threshold: number;
};

// 4x4 Bayer ordered dithering matrix normalized 0..1
const BAYER = [
  0 / 16, 8 / 16, 2 / 16, 10 / 16,
  12 / 16, 4 / 16, 14 / 16, 6 / 16,
  3 / 16, 11 / 16, 1 / 16, 9 / 16,
  15 / 16, 7 / 16, 13 / 16, 5 / 16,
];

export function triggerDitherExplosion(x: number, y: number, intensity: "sm" | "md" | "lg" = "md") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("pro1:dither", { detail: { x, y, intensity } }));
}

export function DitherCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles: Particle[] = [];
    let raf = 0;
    let running = false;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const spawn = (x: number, y: number, intensity: "sm" | "md" | "lg" = "md") => {
      const count = intensity === "lg" ? 96 : intensity === "md" ? 48 : 24;
      const spread = intensity === "lg" ? 9.5 : intensity === "md" ? 6.5 : 4.2;
      const colors = ["#2F6BFF", "#2F6BFF", "#D8CBB3", "#FFFFFF"];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = (0.28 + Math.random() * 0.95) * spread;
        const px = x + (Math.random() - 0.5) * 18;
        const py = y + (Math.random() - 0.5) * 18;
        particles.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() < 0.65 ? 4 : 6,
          life: 0,
          maxLife: 24 + Math.random() * 28,
          color: colors[Math.floor(Math.random() * colors.length)],
          threshold: Math.random(),
        });
      }

      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;

        const progress = p.life / p.maxLife;
        const alpha = 1 - progress;

        // Quantize to a pixel grid and apply Bayer dither threshold dissolution
        const gx = Math.round(p.x / p.size) * p.size;
        const gy = Math.round(p.y / p.size) * p.size;
        const bx = Math.abs(Math.floor(gx / p.size)) % 4;
        const by = Math.abs(Math.floor(gy / p.size)) % 4;
        const bayerVal = BAYER[by * 4 + bx];

        if (alpha > bayerVal * 0.92) {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.min(1, alpha * 1.15);
          ctx.fillRect(gx, gy, p.size, p.size);
        }
      }
      ctx.globalAlpha = 1;

      if (particles.length > 0) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<{ x: number; y: number; intensity?: "sm" | "md" | "lg" }>).detail;
      if (detail) spawn(detail.x, detail.y, detail.intensity ?? "md");
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const trigger = target.closest("[data-dither]");
      if (trigger) {
        const level = (trigger.getAttribute("data-dither") as "sm" | "md" | "lg") || "md";
        spawn(e.clientX, e.clientY, level);
      }
    };

    window.addEventListener("pro1:dither", onCustom);
    window.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pro1:dither", onCustom);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return <canvas ref={canvasRef} className="dither-canvas" aria-hidden="true" />;
}
