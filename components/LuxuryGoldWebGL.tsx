"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function LuxuryGoldWebGL() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    camera.position.set(0, 0, 7.5);

    // 1) Soft champagne-gold particle sprite texture
    const spriteCanvas = document.createElement("canvas");
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sctx = spriteCanvas.getContext("2d");
    if (sctx) {
      const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(255, 240, 196, 1)");
      grad.addColorStop(0.28, "rgba(226, 190, 96, 0.8)");
      grad.addColorStop(0.65, "rgba(184, 142, 48, 0.2)");
      grad.addColorStop(1, "rgba(184, 142, 48, 0)");
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 64, 64);
    }
    const particleTex = new THREE.CanvasTexture(spriteCanvas);

    // 2) Floating champagne-gold dust micro-particles
    const isNarrow = width < 768;
    const particleCount = isNarrow ? 55 : 110;
    const positions = new Float32Array(particleCount * 3);
    const baseX = new Float32Array(particleCount);
    const speeds = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const x = (Math.random() - 0.25) * (isNarrow ? 6 : 10.5);
      const y = (Math.random() - 0.5) * 6.5;
      const z = (Math.random() - 0.5) * 3.8;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      baseX[i] = x;
      speeds[i] = 0.002 + Math.random() * 0.005;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    const particlesMat = new THREE.PointsMaterial({
      map: particleTex,
      size: isNarrow ? 0.12 : 0.135,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // 3) Subtle Swiss-instrument precision reticle rings behind the right-side gold bead
    const reticleGroup = new THREE.Group();
    reticleGroup.position.set(isNarrow ? 0.2 : 2.05, isNarrow ? 0.5 : -0.35, -1.2);

    const outerRingGeo = new THREE.TorusGeometry(2.15, 0.008, 12, 128);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: isNarrow ? 0.12 : 0.22,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    reticleGroup.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(1.72, 0.005, 10, 128);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0xb8c0cc,
      transparent: true,
      opacity: isNarrow ? 0.08 : 0.14,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = 0.28;
    reticleGroup.add(innerRing);

    // Fine radial graduation ticks on the outer dial
    const tickVertices: number[] = [];
    const tickCount = 48;
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const isMajor = i % 6 === 0;
      const r0 = isMajor ? 2.02 : 2.09;
      const r1 = 2.15;
      tickVertices.push(
        Math.cos(a) * r0,
        Math.sin(a) * r0,
        0,
        Math.cos(a) * r1,
        Math.sin(a) * r1,
        0
      );
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(tickVertices, 3)
    );
    const tickMat = new THREE.LineBasicMaterial({
      color: 0xe6c46a,
      transparent: true,
      opacity: isNarrow ? 0.1 : 0.24,
    });
    const ticks = new THREE.LineSegments(tickGeo, tickMat);
    reticleGroup.add(ticks);

    reticleGroup.rotation.set(0.32, -0.35, 0.1);
    scene.add(reticleGroup);

    // Smooth pointer parallax
    let targetPX = 0;
    let targetPY = 0;
    let currentPX = 0;
    let currentPY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      targetPX = nx;
      targetPY = ny;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      if (!container || !renderer) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const narrow = w < 768;
      reticleGroup.position.set(narrow ? 0.2 : 2.05, narrow ? 0.5 : -0.35, -1.2);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      if (disposed || !renderer) return;
      const t = clock.getElapsedTime();

      currentPX += (targetPX - currentPX) * 0.04;
      currentPY += (targetPY - currentPY) * 0.04;

      const posAttr = particlesGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let y = posAttr.getY(i) + speeds[i];
        if (y > 3.4) y = -3.4;
        const x = baseX[i] + Math.sin(t * 0.45 + phases[i]) * 0.14;
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;

      particles.rotation.y = currentPX * 0.08;
      particles.rotation.x = currentPY * 0.05;

      reticleGroup.rotation.z = t * 0.045;
      reticleGroup.rotation.y = -0.35 + currentPX * 0.16;
      reticleGroup.rotation.x = 0.32 + currentPY * 0.1;

      renderer.render(scene, camera);
    };

    renderFrame();

    if (!prefersReducedMotion) {
      const animate = () => {
        if (disposed) return;
        renderFrame();
        rafId = window.requestAnimationFrame(animate);
      };
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      particlesGeo.dispose();
      particlesMat.dispose();
      particleTex.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      tickGeo.dispose();
      tickMat.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    />
  );
}
