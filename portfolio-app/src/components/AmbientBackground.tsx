"use client";

import { useEffect, useRef } from "react";

const frameInterval = 1000 / 30;

export default function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = document.getElementById("hero");
    const context = canvas?.getContext("2d");
    if (!canvas || !hero || !context) return;

    const media = window.matchMedia("(min-width: 64rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const particles = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: Math.random() * 1.15 + 0.5,
      vx: (Math.random() - 0.5) * 12,
      vy: -(Math.random() * 16 + 5),
      alpha: Math.random() * 0.45 + 0.1,
    }));

    let width = 1;
    let height = 1;
    let fadeDistance = 1;
    let strength = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let previous = 0;

    const render = () => {
      const now = performance.now();
      const elapsed = Math.min(0.1, (now - previous) / 1000);
      previous = now;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#b4a0ff";
      for (const particle of particles) {
        particle.x = (particle.x + particle.vx * elapsed / width + 1) % 1;
        particle.y = (particle.y + particle.vy * elapsed / height + 1) % 1;
        context.globalAlpha = particle.alpha * strength;
        context.beginPath();
        context.arc(particle.x * width, particle.y * height, particle.radius, 0, Math.PI * 2);
        context.fill();
      }
      timer = setTimeout(render, frameInterval);
    };

    const update = () => {
      strength = Math.max(0, 1 - window.scrollY / fadeDistance);
      if (media.matches && !document.hidden && strength > 0 && !hero.hasAttribute("data-scrubbing")) {
        if (timer === undefined) {
          previous = performance.now();
          render();
        }
      } else if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
        context.clearRect(0, 0, width, height);
      }
    };

    const measure = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      fadeDistance = Math.max(1, hero.offsetHeight - height * 0.6);
      update();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(hero);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", update, { passive: true });
    hero.addEventListener("hero-scrub-change", update);
    document.addEventListener("visibilitychange", update);
    media.addEventListener("change", update);
    measure();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", update);
      hero.removeEventListener("hero-scrub-change", update);
      document.removeEventListener("visibilitychange", update);
      media.removeEventListener("change", update);
      clearTimeout(timer);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-10 size-full pointer-events-none opacity-60" aria-hidden="true" />;
}
