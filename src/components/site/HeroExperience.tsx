"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CardProduct } from "@/lib/catalog";
import { Magnetic } from "./Magnetic";
import { triggerDitherExplosion } from "./DitherCanvas";

gsap.registerPlugin(ScrollTrigger);

export function HeroExperience({ products }: { products: CardProduct[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(false);
  const scrollProgressRef = useRef(0);

  const featured = products.slice(0, 5);

  useEffect(() => {
    const section = sectionRef.current;
    const container = canvasWrapRef.current;
    if (!section || !container) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmall = window.innerWidth < 768;

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    if (reduced) {
      return () => st.kill();
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSmall, alpha: true, powerPreference: "high-performance" });
    } catch {
      return () => st.kill();
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    setWebglReady(true);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0, isSmall ? 12.2 : 9.4);

    // Warm studio fill + restrained electric-blue directional rim
    const ambient = new THREE.AmbientLight(0xd8cbb3, 1.45);
    scene.add(ambient);

    const blueLight = new THREE.PointLight(0x2f6bff, 14, 22, 1.6);
    blueLight.position.set(3.8, 2.2, 5.2);
    scene.add(blueLight);

    const sandLight = new THREE.PointLight(0xd8cbb3, 5.5, 18, 1.8);
    sandLight.position.set(-4.6, -1.8, 4.4);
    scene.add(sandLight);

    // Floating gallery composition positioned asymmetrically to breathe with the typography
    const cluster = new THREE.Group();
    scene.add(cluster);

    const specs = isSmall
      ? [
          { x: 0.2, y: 1.55, z: 0.4, rx: -0.05, ry: -0.18, rz: -0.02, scale: 0.96, ex: 0.4, ey: 1.2, ez: 1.8 },
          { x: -1.7, y: 2.3, z: -1.4, rx: 0.04, ry: 0.22, rz: 0.02, scale: 0.72, ex: -1.6, ey: 1.8, ez: -0.6 },
          { x: 1.9, y: 0.25, z: -1.1, rx: -0.06, ry: -0.24, rz: -0.01, scale: 0.74, ex: 1.8, ey: -0.8, ez: 0.4 },
        ]
      : [
          { x: 2.35, y: 0.18, z: 0.9, rx: -0.04, ry: -0.24, rz: -0.015, scale: 1.15, ex: 1.4, ey: 0.6, ez: 2.2 },
          { x: 4.55, y: 1.55, z: -1.2, rx: 0.05, ry: -0.34, rz: 0.02, scale: 0.78, ex: 2.6, ey: 1.8, ez: -0.5 },
          { x: -0.45, y: 1.72, z: -1.65, rx: 0.04, ry: 0.16, rz: -0.01, scale: 0.74, ex: -1.8, ey: 1.5, ez: -0.8 },
          { x: 4.15, y: -1.52, z: -0.65, rx: -0.07, ry: -0.28, rz: 0.015, scale: 0.82, ex: 2.1, ey: -1.6, ez: 0.6 },
          { x: 0.65, y: -1.78, z: -2.2, rx: -0.04, ry: 0.14, rz: 0.01, scale: 0.68, ex: -1.2, ey: -1.5, ez: -1.2 },
        ];

    const planes: Array<{ group: THREE.Group; base: (typeof specs)[number]; phase: number }> = [];
    const textures: THREE.Texture[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const cardGeo = new THREE.PlaneGeometry(3.6, 2.25);
    const backGeo = new THREE.PlaneGeometry(3.64, 2.29);
    geometries.push(cardGeo, backGeo);

    specs.forEach((spec, idx) => {
      const product = featured[idx];
      const g = new THREE.Group();
      g.position.set(spec.x, spec.y, spec.z);
      g.rotation.set(spec.rx, spec.ry, spec.rz);
      g.scale.setScalar(spec.scale);

      const backMat = new THREE.MeshBasicMaterial({
        color: idx === 0 ? 0x2f6bff : 0x2b2926,
        transparent: true,
        opacity: idx === 0 ? 0.42 : 0.35,
      });
      materials.push(backMat);
      const back = new THREE.Mesh(backGeo, backMat);
      back.position.z = -0.02;
      g.add(back);

      const faceMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.55,
        metalness: 0.05,
        transparent: true,
        opacity: idx === 0 ? 0.96 : 0.78,
      });
      materials.push(faceMat);
      const face = new THREE.Mesh(cardGeo, faceMat);
      face.position.z = 0.01;
      g.add(face);

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 1024;
        c.height = 640;
        const c2d = c.getContext("2d");
        if (c2d) {
          c2d.fillStyle = "#1B1B1A";
          c2d.fillRect(0, 0, c.width, c.height);
          c2d.drawImage(img, 0, 0, c.width, c.height);
          const tex = new THREE.CanvasTexture(c);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          textures.push(tex);
          faceMat.map = tex;
          faceMat.needsUpdate = true;
        }
      };
      img.src = product?.preview || `/mockups/pro1-layer-${idx}`;

      cluster.add(g);
      planes.push({ group: g, base: spec, phase: idx * 1.55 });
    });

    // Sparse, atmospheric dither particles drifting quietly in depth
    const pCount = isSmall ? 90 : 210;
    const positions = new Float32Array(pCount * 3);
    const colors = new Float32Array(pCount * 3);
    const blueC = new THREE.Color(0x2f6bff);
    const sandC = new THREE.Color(0xd8cbb3);

    for (let i = 0; i < pCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
      const c = Math.random() < 0.35 ? blueC : sandC;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometries.push(pGeo);

    const pMat = new THREE.PointsMaterial({
      size: 0.052,
      vertexColors: true,
      transparent: true,
      opacity: 0.52,
      sizeAttenuation: true,
    });
    materials.push(pMat);
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 12.2 : 9.4;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const s = scrollProgressRef.current;

      curX += (targetX - curX) * 0.045;
      curY += (targetY - curY) * 0.045;

      cluster.rotation.y = curX * 0.16;
      cluster.rotation.x = -curY * 0.1 + s * 0.14;

      blueLight.position.x = 3.8 + curX * 2.2;
      blueLight.position.y = 2.2 - curY * 1.6;

      planes.forEach((p, idx) => {
        const floatY = Math.sin(t * 0.65 + p.phase) * 0.08;
        const floatX = Math.cos(t * 0.45 + p.phase) * 0.04;
        const depthMul = idx === 0 ? 0.34 : 0.16;

        p.group.position.x = p.base.x + floatX + curX * depthMul + p.base.ex * s;
        p.group.position.y = p.base.y + floatY - curY * depthMul + p.base.ey * s;
        p.group.position.z = p.base.z + p.base.ez * s;
        p.group.rotation.y = p.base.ry + curX * 0.06 + (idx % 2 === 0 ? 1 : -1) * s * 0.28;
        p.group.rotation.x = p.base.rx - curY * 0.05 + s * 0.1;
      });

      points.rotation.y = t * 0.025 + curX * 0.08;
      points.position.z = s * 1.8;

      renderer!.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      st.kill();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((tx) => tx.dispose());
      renderer?.dispose();
    };
  }, [featured.length]);

  const handleCanvasBurst = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("a, button")) return;
    triggerDitherExplosion(e.clientX, e.clientY, "md");
  };

  return (
    <section
      ref={sectionRef}
      className="hero-open"
      aria-label="Introduction"
      onClick={handleCanvasBurst}
    >
      {/* Full-bleed WebGL 3D exhibition floating freely in open space */}
      <div ref={canvasWrapRef} className="hero-open-webgl" aria-hidden="true" />

      {/* Graceful CSS 3D fallback for reduced-motion or pre-hydration */}
      {!webglReady && (
        <div className="hero-open-fallback" aria-hidden="true">
          {featured.slice(0, 3).map((item, i) => (
            <div key={item.id} className={`hero-fb-plane hero-fb-plane--${i}`}>
              <img src={item.preview} alt="" />
            </div>
          ))}
        </div>
      )}

      {/* Subtle directional vignette so typography remains effortlessly legible */}
      <div className="hero-open-scrim" aria-hidden="true" />

      <div className="container hero-open-content">
        <div className="hero-open-eyebrow">
          <span className="label label--dim">DIGITAL DESIGN / WEB DEVELOPMENT / 001</span>
        </div>

        <div className="hero-open-main">
          <h1 className="display-xl hero-open-title">
            Your Next
            <br />
            Website
            <br />
            Starts Here<span className="blue">.</span>
          </h1>
        </div>

        <div className="hero-open-foot">
          <p className="lede">
            Discover exceptional website designs, find the perfect starting point for your next project, or let us
            build something entirely unique for your business.
          </p>

          <div className="hero-open-actions">
            <Magnetic>
              <Link href="/websites" className="btn btn--primary" data-dither="md">
                Explore Websites <span className="btn-arrow">→</span>
              </Link>
            </Magnetic>
            <Magnetic>
              <a href="#custom-development" className="btn" data-dither="sm">
                Request a Custom Website
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
