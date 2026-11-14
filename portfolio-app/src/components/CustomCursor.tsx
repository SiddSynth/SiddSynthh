"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";

function subscribeTouch(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mediaQuery = window.matchMedia("(pointer: coarse)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getTouchSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const [cursorText, setCursorText] = useState("");
  const [isHovering, setIsHovering] = useState(false);

  const isTouch = useSyncExternalStore(subscribeTouch, getTouchSnapshot, () => false);

  useEffect(() => {
    if (isTouch) return;

    const cursor = cursorRef.current;
    const follower = followerRef.current;
    if (!cursor || !follower) return;

    let mouseX = -100;
    let mouseY = -100;
    let followerX = -100;
    let followerY = -100;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

      const target = e.target as HTMLElement | null;
      const interactiveEl = target?.closest("[data-cursor]") as HTMLElement | null;
      if (interactiveEl) {
        setIsHovering(true);
        setCursorText(interactiveEl.getAttribute("data-cursor") || "");
      } else if (target?.closest("a, button, [role='button']")) {
        setIsHovering(true);
        setCursorText("");
      } else {
        setIsHovering(false);
        setCursorText("");
      }
    };

    let rafId: number;
    const render = () => {
      followerX += (mouseX - followerX) * 0.2;
      followerY += (mouseY - followerY) * 0.2;
      follower.style.transform = `translate3d(${followerX}px, ${followerY}px, 0)`;
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, [isTouch]);

  if (isTouch) return null;

  return (
    <>
      {/* Precision center dot */}
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-violet-400 pointer-events-none z-[100] -translate-x-1/2 -translate-y-1/2 mix-blend-difference transition-opacity duration-300"
      />

      {/* Fluid follower ring */}
      <div
        ref={followerRef}
        className={`fixed top-0 left-0 pointer-events-none z-[99] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/40 transition-[width,height,background-color,border-color] duration-300 flex items-center justify-center ${
          isHovering
            ? cursorText
              ? "w-20 h-20 bg-violet-950/80 backdrop-blur-sm border-violet-400/80 shadow-[0_0_25px_rgba(139,92,246,0.4)]"
              : "w-10 h-10 bg-violet-500/15 border-violet-400/60"
            : "w-7 h-7 bg-transparent border-stone-600/40"
        }`}
      >
        {cursorText && (
          <span className="font-mono text-[9px] font-bold tracking-widest text-violet-200 uppercase select-none">
            {cursorText}
          </span>
        )}
      </div>
    </>
  );
}
