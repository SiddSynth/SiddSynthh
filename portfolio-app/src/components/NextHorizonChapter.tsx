"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE, CHAPTERS } from "@/data/portfolioData";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function NextHorizonChapter() {
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Smooth Fade-In Transition (Stays visible at the bottom)
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      // Parallax subtle drift on background
      if (bgRef.current) {
        gsap.to(bgRef.current, {
          y: 70,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const copyEmail = () => {
    navigator.clipboard.writeText(PROFILE.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section
      ref={sectionRef}
      id="horizon"
      className="relative z-20 min-h-screen bg-[#09090b] text-[#f4f4f6] px-6 sm:px-10 lg:px-16 pt-32 pb-16 flex flex-col justify-between overflow-hidden"
    >
      {/* CONTINUOUS ENVIRONMENTAL BACKGROUND: Chapter 07 Summit Celestial Horizon */}
      <div
        ref={bgRef}
        className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden z-0"
      >
        <Image
          src="/images/horizon-bg.webp"
          alt="Summit Celestial Horizon"
          fill
          sizes="100vw"
          className="object-cover object-bottom opacity-55 mix-blend-screen scale-105 transform-gpu animate-ambient-drift"
        />
        {/* Seamless Atmospheric Mist Top Blend */}
        <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-[#09090b] via-[#09090b]/70 to-transparent" />
        {/* Soft Radial Vignette */}
        <div className="absolute inset-0 bg-radial from-transparent via-[#09090b]/30 to-[#09090b]/80" />
      </div>

      {/* Ambient Atmospheric Violet Depth */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-violet-900/20 rounded-full blur-[120px] pointer-events-none" />

      <div ref={contentRef} className="max-w-6xl mx-auto w-full relative z-10 my-auto py-12 transition-opacity">
        {/* Eyebrow */}
        <div className="flex items-center gap-3 mb-8">
          <span className="w-8 h-[1px] bg-violet-400" />
          <span className="font-mono text-xs sm:text-[13px] tracking-[0.25em] uppercase text-violet-300 font-medium">
            07 / 07 — THE NEXT HORIZON
          </span>
        </div>

        {/* Monumental Closing Statement */}
        <div className="space-y-6 max-w-4xl mb-16">
          <h2 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-[#FAF8F5] font-light leading-[1.02] tracking-tight">
            Let&apos;s build something <br />
            <span className="italic font-normal text-violet-300 drop-shadow-[0_0_35px_rgba(139,92,246,0.35)]">
              worth exploring.
            </span>
          </h2>

          <p className="text-stone-300 text-base sm:text-xl font-light leading-relaxed max-w-2xl">
            Whether you&apos;re building intelligent AI systems, architecting mission-critical platforms, or pioneering creative interfaces—I am ready to contribute.
          </p>
        </div>

        {/* Direct Action Hub */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {/* Email Action Card */}
          <div className="md:col-span-7 p-8 rounded-3xl border border-violet-500/30 bg-gradient-to-br from-stone-950 via-[#100d1e] to-stone-950 flex flex-col justify-between gap-6 shadow-[0_15px_40px_rgba(0,0,0,0.5)]">
            <div className="space-y-2">
              <span className="font-mono text-[10px] tracking-widest uppercase text-violet-400 block">
                {"// DIRECT CONTACT"}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-stone-100 font-light">
                {PROFILE.email}
              </h3>
              <p className="text-stone-400 text-xs sm:text-sm font-light">
                Feel free to email me directly regarding full-time opportunities, engineering collaborations, or technical discussions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${PROFILE.email}`}
                className="px-6 py-3 rounded-full bg-violet-600 hover:bg-violet-500 text-white font-mono text-xs uppercase tracking-widest font-semibold transition-all shadow-[0_0_20px_rgba(139,92,246,0.4)]"
              >
                Send Email Directly ↗
              </a>

              <button
                onClick={copyEmail}
                className="px-5 py-3 rounded-full border border-stone-700 hover:border-violet-400/60 bg-stone-900/60 text-stone-200 hover:text-white font-mono text-xs uppercase tracking-widest transition-all"
              >
                {copied ? "✓ Copied to Clipboard" : "Copy Address"}
              </button>
            </div>
          </div>

          {/* Social Channels & Resume */}
          <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-4">
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-2xl border border-stone-800/80 bg-stone-950/40 hover:border-violet-500/40 hover:bg-stone-900/40 transition-all flex items-center justify-between group"
            >
              <div>
                <span className="font-mono text-[10px] text-stone-500 uppercase tracking-widest block mb-1">
                  PROFESSIONAL NETWORK
                </span>
                <span className="font-serif text-xl text-stone-100 group-hover:text-violet-300 transition-colors">
                  LinkedIn Profile
                </span>
              </div>
              <span className="text-stone-500 group-hover:text-violet-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all text-lg">
                ↗
              </span>
            </a>

            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-2xl border border-stone-800/80 bg-stone-950/40 hover:border-violet-500/40 hover:bg-stone-900/40 transition-all flex items-center justify-between group"
            >
              <div>
                <span className="font-mono text-[10px] text-stone-500 uppercase tracking-widest block mb-1">
                  OPEN SOURCE REPOSITORIES
                </span>
                <span className="font-serif text-xl text-stone-100 group-hover:text-violet-300 transition-colors">
                  GitHub Profile
                </span>
              </div>
              <span className="text-stone-500 group-hover:text-violet-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all text-lg">
                ↗
              </span>
            </a>

            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 rounded-2xl border border-stone-800/80 bg-stone-950/40 hover:border-violet-500/40 hover:bg-stone-900/40 transition-all flex items-center justify-between group"
            >
              <div>
                <span className="font-mono text-[10px] text-stone-500 uppercase tracking-widest block mb-1">
                  CURRICULUM VITAE
                </span>
                <span className="font-serif text-xl text-stone-100 group-hover:text-violet-300 transition-colors">
                  Verified Resume (PDF)
                </span>
              </div>
              <span className="text-stone-500 group-hover:text-violet-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all text-lg">
                ↗
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Minimalist Light Noir Footer */}
      <footer className="w-full max-w-7xl mx-auto pt-16 border-t border-stone-800/60 relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6 font-mono text-xs text-stone-500">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full border border-stone-800 bg-stone-900 flex items-center justify-center text-[10px] text-stone-300 font-bold">
            {PROFILE.monogram}
          </div>
          <span>
            {PROFILE.name.toUpperCase()} · © 2026
          </span>
        </div>

        {/* Quick Chapter Return Rail */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-[11px]">
          {CHAPTERS.map((ch) => (
            <Link
              key={ch.id}
              href={`#${ch.id}`}
              className="hover:text-stone-300 transition-colors"
            >
              {ch.number} {ch.label}
            </Link>
          ))}
        </div>

        <div className="text-[11px] text-stone-600">
          LIGHT NOIR × EDITORIAL FUTURISM
        </div>
      </footer>
    </section>
  );
}
