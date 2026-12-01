"use client";

import React, { useState, useEffect, useRef } from "react";
import { CHAPTERS, PROFILE } from "@/data/portfolioData";
import SoundToggle from "@/components/SoundToggle";

export default function Navbar() {
  const [activeChapter, setActiveChapter] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const chapters = CHAPTERS.map(({ id }) => document.getElementById(id));
    let starts: number[] = [];
    let viewportHeight = 0;
    let bottom = 0;
    let active = "";
    let hasScrolled = false;

    const track = () => {
      const y = window.scrollY;
      const marker = y + viewportHeight * 0.32;
      let index = starts.length - 1;
      if (y < bottom - 2 || bottom <= 0) {
        while (index > 0 && starts[index] > marker) index--;
      }
      const next = CHAPTERS[index].id;
      if (next !== active) {
        active = next;
        setActiveChapter(next);
      }
      if (hasScrolled !== (y > 40)) {
        hasScrolled = y > 40;
        setScrolled(hasScrolled);
      }
    };

    const measure = () => {
      const y = window.scrollY;
      viewportHeight = window.innerHeight;
      starts = chapters.map((chapter) => (chapter?.getBoundingClientRect().top ?? Infinity) + y);
      bottom = document.documentElement.scrollHeight - viewportHeight;
      track();
    };

    const observer = new ResizeObserver(measure);
    chapters.forEach((chapter) => { if (chapter) observer.observe(chapter); });
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", track, { passive: true });
    measure();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", track);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const desktop = window.matchMedia("(min-width: 80rem)");
    const closeOnDesktop = () => { if (desktop.matches) setMobileMenuOpen(false); };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 px-5 sm:px-8 2xl:px-16 py-3.5 border-b transition-colors duration-200 ${
          scrolled
            ? "bg-[#09090b]/95 border-white/[0.08]"
            : "bg-transparent border-transparent"
        }`}
      >
        <nav className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Left: SS Monogram & Name */}
          <a
            href="#hero"
            className="group flex items-center gap-3 text-stone-200 hover:text-white transition-colors"
          >
            <div className="w-8 h-8 rounded-full border border-stone-700/60 bg-stone-900/60 flex items-center justify-center font-mono text-xs font-semibold tracking-wider text-stone-300 group-hover:border-violet-500/60 group-hover:text-violet-200 transition-colors duration-300">
              {PROFILE.monogram}
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-xs sm:text-sm tracking-[0.18em] uppercase font-medium text-stone-200/90 group-hover:text-white transition-colors">
                {PROFILE.name}
              </span>
              <span className="font-mono text-[9px] tracking-widest uppercase text-stone-500 hidden sm:block">
                AI · DATA · SOFTWARE
              </span>
            </div>
          </a>

          {/* Centre: Chapter Navigation with Active-State Tracking (Desktop) */}
          <div className="hidden xl:flex items-center gap-1.5 xl:gap-2 px-3 py-1.5 rounded-full border border-white/[0.07] bg-stone-950/40">
            {CHAPTERS.map((ch) => {
              const isActive = activeChapter === ch.id;
              return (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`group relative flex items-center gap-1.5 px-2 py-1.5 rounded-full font-mono text-[11px] tracking-wider transition-colors duration-200 ${
                    isActive
                      ? "text-white bg-violet-600/20 border border-violet-500/40"
                      : "text-stone-400 hover:text-stone-200 hover:bg-white/[0.04] border border-transparent"
                  }`}
                >
                  <span
                    className={`text-[9px] transition-colors ${
                      isActive ? "text-violet-300" : "text-stone-500 group-hover:text-stone-400"
                    }`}
                  >
                    {ch.number}
                  </span>
                  <span>{ch.label}</span>
                  {isActive && (
                    <span className="w-1 h-1 rounded-full bg-violet-400" />
                  )}
                </a>
              );
            })}
          </div>

          {/* Right: Actions (Desktop & Tablet) */}
          <div className="hidden xl:flex items-center gap-3">
            <SoundToggle />
            <a
              href="#horizon"
              className="group relative inline-flex items-center gap-2 px-4 py-2 rounded-full border border-violet-500/30 bg-stone-950/50 text-xs font-mono tracking-[0.16em] uppercase text-stone-200 hover:text-white hover:border-violet-400/80 transition-colors duration-300"
            >
              <span className="relative flex h-2 w-2">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500" />
              </span>
              <span>LET&apos;S CONNECT</span>
              <span className="text-violet-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200">
                ↗
              </span>
            </a>
          </div>

          {/* Mobile Right Action Cluster: Compact Sound Toggle + Hamburger Button */}
          <div className="flex items-center gap-2.5 xl:hidden">
            <div>
              <SoundToggle isCompact />
            </div>
            <button
              ref={menuButton}
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-chapters"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-full border border-stone-800 bg-stone-900/60 text-stone-300 hover:text-white hover:border-violet-500/50 transition-colors"
              aria-label="Toggle navigation menu"
            >
              <div className="w-5 h-4 flex flex-col justify-between">
                <span
                  className={`h-0.5 w-full bg-current transition-transform duration-300 ${
                    mobileMenuOpen ? "rotate-45 translate-y-1.5" : ""
                  }`}
                />
                <span
                  className={`h-0.5 w-full bg-current transition-opacity duration-300 ${
                    mobileMenuOpen ? "opacity-0" : ""
                  }`}
                />
                <span
                  className={`h-0.5 w-full bg-current transition-transform duration-300 ${
                    mobileMenuOpen ? "-rotate-45 -translate-y-1.5" : ""
                  }`}
                />
              </div>
            </button>
          </div>
        </nav>
      </header>

      {/* Fullscreen Mobile Navigation Overlay */}
      {mobileMenuOpen && (
        <nav id="mobile-chapters" aria-label="Chapter navigation" className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-[#09090b] flex flex-col gap-8 p-6 xl:hidden">
          <div className="space-y-6">
            <span className="font-mono text-xs tracking-widest uppercase text-violet-400 block mb-4">
              {"// CHAPTER NAVIGATION"}
            </span>
            <div className="flex flex-col gap-4">
              {CHAPTERS.map((ch) => {
                const isActive = activeChapter === ch.id;
                return (
                  <a
                    key={ch.id}
                    href={`#${ch.id}`}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-baseline justify-between py-2 border-b border-stone-800/60 group transition-colors ${
                      isActive ? "text-violet-300 border-violet-500/40" : "text-stone-300 hover:text-white"
                    }`}
                  >
                    <span className="font-serif text-2xl tracking-tight">
                      {ch.title}
                    </span>
                    <span className="font-mono text-xs text-stone-500 group-hover:text-violet-400">
                      {ch.number}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          <div className="pt-6 border-t border-stone-800 flex flex-col gap-4">
            {/* Drawer Ambient Audio Toggle */}
            <div className="flex items-center justify-between py-2 border-b border-stone-800/60">
              <span className="font-mono text-xs uppercase tracking-wider text-stone-400">
                AMBIENT SOUND
              </span>
              <SoundToggle />
            </div>

            <a
              href="#horizon"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-3 rounded-full bg-violet-600 text-white font-mono text-xs tracking-widest uppercase font-semibold"
            >
              LET&apos;S CONNECT ↗
            </a>
            <div className="flex justify-between font-mono text-[11px] text-stone-500">
              <a href={PROFILE.github} target="_blank" rel="noreferrer" className="hover:text-white">
                GITHUB
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="hover:text-white">
                LINKEDIN
              </a>
              <a href={PROFILE.resumeUrl} target="_blank" rel="noreferrer" className="hover:text-white">
                RESUME
              </a>
            </div>
          </div>
        </nav>
      )}
    </>
  );
}
