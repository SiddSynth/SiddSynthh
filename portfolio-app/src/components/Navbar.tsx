"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { CHAPTERS, PROFILE } from "@/data/portfolioData";
import SoundToggle from "@/components/SoundToggle";

interface NavbarProps {
  activeChapter?: string;
}

export default function Navbar({ activeChapter = "hero" }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 px-6 sm:px-10 lg:px-16 transition-all duration-300 ${
          scrolled
            ? "py-3.5 bg-[#09090b]/80 backdrop-blur-xl border-b border-white/[0.06] shadow-[0_4px_30px_rgba(0,0,0,0.6)]"
            : "py-6 bg-transparent"
        }`}
      >
        <nav className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Left: SS Monogram & Name */}
          <Link
            href="#hero"
            className="group flex items-center gap-3 text-stone-200 hover:text-white transition-colors"
          >
            <div className="w-8 h-8 rounded-full border border-stone-700/60 bg-stone-900/60 backdrop-blur-md flex items-center justify-center font-mono text-xs font-semibold tracking-wider text-stone-300 group-hover:border-violet-500/60 group-hover:text-violet-200 group-hover:shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all duration-300">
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
          </Link>

          {/* Centre: Chapter Navigation with Active-State Tracking (Desktop) */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 px-3 py-1.5 rounded-full border border-white/[0.07] bg-stone-950/40 backdrop-blur-md">
            {CHAPTERS.map((ch) => {
              const isActive = activeChapter === ch.id;
              return (
                <Link
                  key={ch.id}
                  href={`#${ch.id}`}
                  className={`group relative flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] tracking-wider transition-all duration-200 ${
                    isActive
                      ? "text-white bg-violet-600/20 border border-violet-500/40 shadow-[0_0_12px_rgba(139,92,246,0.25)]"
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
                    <span className="w-1 h-1 rounded-full bg-violet-400 shadow-[0_0_6px_#8b5cf6]" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right: Actions (Desktop & Tablet) */}
          <div className="hidden sm:flex items-center gap-3">
            <SoundToggle />
            <Link
              href="#horizon"
              className="group relative inline-flex items-center gap-2 px-4 py-2 rounded-full border border-violet-500/30 bg-stone-950/50 backdrop-blur-md text-xs font-mono tracking-[0.16em] uppercase text-stone-200 hover:text-white hover:border-violet-400/80 hover:shadow-[0_0_20px_rgba(139,92,246,0.35)] transition-all duration-300"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500 shadow-[0_0_8px_#8b5cf6]" />
              </span>
              <span>LET&apos;S CONNECT</span>
              <span className="text-violet-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200">
                ↗
              </span>
            </Link>
          </div>

          {/* Mobile Right Action Cluster: Compact Sound Toggle + Hamburger Button */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="sm:hidden">
              <SoundToggle isCompact />
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-full border border-stone-800 bg-stone-900/60 backdrop-blur-md text-stone-300 hover:text-white hover:border-violet-500/50 transition-colors"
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
        <div className="fixed inset-0 z-40 bg-[#09090b]/95 backdrop-blur-2xl flex flex-col justify-between p-8 pt-28 lg:hidden animate-in fade-in duration-300">
          <div className="space-y-6">
            <span className="font-mono text-xs tracking-widest uppercase text-violet-400 block mb-4">
              {"// CHAPTER NAVIGATION"}
            </span>
            <div className="flex flex-col gap-4">
              {CHAPTERS.map((ch) => {
                const isActive = activeChapter === ch.id;
                return (
                  <Link
                    key={ch.id}
                    href={`#${ch.id}`}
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
                  </Link>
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

            <Link
              href="#horizon"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-3 rounded-full bg-violet-600 text-white font-mono text-xs tracking-widest uppercase font-semibold shadow-[0_0_20px_rgba(139,92,246,0.4)]"
            >
              LET&apos;S CONNECT ↗
            </Link>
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
        </div>
      )}
    </>
  );
}
