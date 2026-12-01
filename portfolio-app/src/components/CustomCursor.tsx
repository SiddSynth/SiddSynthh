"use client";

import { useEffect, useRef } from "react";

export default function CustomCursor() {
  const followerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const follower = followerRef.current!;
    const ring = ringRef.current!;
    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let visible = false;
    let frame = 0;
    let last = 0;

    const follow = (now: number) => {
      frame = 0;
      const amount = 1 - Math.exp(-Math.min(40, now - last) / 65);
      last = now;
      x += (targetX - x) * amount;
      y += (targetY - y) * amount;
      if (Math.abs(targetX - x) + Math.abs(targetY - y) < 0.6) {
        x = targetX;
        y = targetY;
      } else {
        frame = requestAnimationFrame(follow);
      }
      follower.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const move = (event: PointerEvent) => {
      if (!media.matches || document.hidden || event.pointerType !== "mouse") return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        x = targetX;
        y = targetY;
        follower.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        follower.style.opacity = "1";
        visible = true;
      }
      if (!frame && (x !== targetX || y !== targetY)) {
        last = performance.now();
        frame = requestAnimationFrame(follow);
      }
    };

    const hover = ({ target }: PointerEvent) => {
      if (media.matches && target instanceof Element) {
        ring.style.scale = target.closest("a, button, input, [role='button']") ? "1.45" : "1";
      }
    };
    const hide = () => {
      visible = false;
      follower.style.opacity = "0";
      cancelAnimationFrame(frame);
      frame = 0;
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", hover, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hide);
    media.addEventListener("change", hide);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", hover);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hide);
      media.removeEventListener("change", hide);
      hide();
    };
  }, []);

  return (
    <div ref={followerRef} aria-hidden="true" className="decorative-cursor pointer-events-none fixed top-0 left-0 z-[99] opacity-0">
      <div ref={ringRef} className="size-7 -translate-1/2 rounded-full border border-violet-300/55 transition-[scale] duration-200 ease-out" />
    </div>
  );
}
