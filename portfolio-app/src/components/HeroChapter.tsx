"use client";

import React, { useEffect, useRef, useState, useCallback, useSyncExternalStore } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "@/data/portfolioData";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function HeroChapter() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const discoveryContentRef = useRef<HTMLDivElement>(null);

  const [isVideoReady, setIsVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const targetTimeRef = useRef(0);

  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.currentTime = 0.001;
    } catch {}
    setIsVideoReady(true);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (video && video.readyState >= 1) {
      try {
        video.currentTime = 0.001;
      } catch {}
      setIsVideoReady(true);
    }
  }, []);

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const playhead = { progress: 0 };

      // Master scroll timeline with pinning & smooth scrub
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "+=260%",
          pin: true,
          anticipatePin: 1,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      // 1. Scrub video playhead linearly 0 -> 1
      tl.to(
        playhead,
        {
          progress: 1,
          ease: "none",
          duration: 1,
          onUpdate: () => {
            if (videoRef.current && videoRef.current.duration) {
              targetTimeRef.current = playhead.progress * videoRef.current.duration;
            }
          },
        },
        0
      );

      // 2. Chapter 01 (The Infinite Horizon) fades out
      if (heroContentRef.current) {
        tl.to(
          heroContentRef.current,
          {
            opacity: 0,
            y: -40,
            ease: "power2.inOut",
            duration: 0.28,
            pointerEvents: "none",
          },
          0.16
        );
      }

      // 3. Chapter 02 (The Discovery) reveals as mountains emerge
      if (discoveryContentRef.current) {
        tl.fromTo(
          discoveryContentRef.current,
          {
            opacity: 0,
            y: 40,
            pointerEvents: "none",
          },
          {
            opacity: 1,
            y: 0,
            ease: "power2.out",
            duration: 0.32,
            pointerEvents: "auto",
          },
          0.56
        );

        // 5. Chapter 02 (The Discovery) fades out as we scroll toward Chapter 03
        tl.to(
          discoveryContentRef.current,
          {
            opacity: 0,
            y: -35,
            ease: "power2.in",
            duration: 0.1,
            pointerEvents: "none",
          },
          0.9
        );
      }
    }, containerRef);

    // Continuous vsync seeking loop
    const updateVideoSeek = () => {
      const video = videoRef.current;
      if (!video || !video.duration) return;

      const duration = video.duration;
      const clampedTarget = Math.max(0, Math.min(targetTimeRef.current, duration - 0.04));

      if (!video.seeking && Math.abs(video.currentTime - clampedTarget) > 0.02) {
        video.currentTime = clampedTarget;
      }
    };

    gsap.ticker.add(updateVideoSeek);

    return () => {
      gsap.ticker.remove(updateVideoSeek);
      ctx.revert();
    };
  }, [reducedMotion, isVideoReady]);

  return (
    <section className="relative w-full bg-[#09090b]">
      <div
        ref={containerRef}
        id="hero"
        className="relative w-full h-screen overflow-hidden bg-[#09090b] select-none"
      >
      {/* 1. CINEMATIC VIDEO BACKGROUND LAYER */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        {!videoError ? (
          <video
            ref={videoRef}
            src="/videos/hero-transition.mp4"
            poster="/images/hero-poster.webp"
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            onLoadedMetadata={handleLoadedMetadata}
            onError={() => setVideoError(true)}
            className="w-full h-full object-cover object-center pointer-events-none transform-gpu will-change-transform"
            aria-hidden="true"
          />
        ) : (
          <div className="relative w-full h-full">
            <Image
              src="/images/hero-poster.webp"
              alt="Cosmic Gateway and Lavender Mountain Landscape"
              fill
              priority
              className="object-cover object-center"
            />
          </div>
        )}

        {/* 2. ATMOSPHERIC LIGHT NOIR OVERLAYS */}
        <div className="absolute inset-0 bg-radial-[at_50%_50%] from-transparent via-black/25 to-black/65 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/85 via-transparent to-[#09090b]/50 pointer-events-none" />
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#09090b]/70 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-transparent pointer-events-none" />
      </div>

      {/* 3. HTML INTERFACE & EDITORIAL NARRATIVE */}
      <div className="relative z-10 w-full h-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 flex flex-col justify-between pt-28 pb-12">
        {/* CHAPTER 01: THE INFINITE HORIZON */}
        <div
          ref={heroContentRef}
          className="flex-1 flex flex-col justify-center max-w-3xl will-change-[transform,opacity]"
        >
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-6">
            <span className="w-8 h-[1px] bg-violet-400/80" />
            <span className="font-mono text-xs sm:text-[13px] tracking-[0.25em] uppercase text-violet-300 font-medium">
              01 / 07 — THE INFINITE HORIZON
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[1.04] tracking-[-0.03em] text-[#FAF8F5] mb-8 font-light">
            Turning ideas <br />
            <span className="italic font-medium text-violet-500 drop-shadow-[0_2px_18px_rgba(0,0,0,0.85)]">
              into intelligent
            </span>{" "}
            <br />
            experiences.
          </h1>

          {/* Supporting Text */}
          <p className="text-base sm:text-lg md:text-xl text-stone-300/90 max-w-xl font-light leading-relaxed mb-8">
            {PROFILE.subheadline}
          </p>

          {/* Focus Tags */}
          <div className="flex flex-wrap items-center gap-3 text-stone-400">
            <span className="font-mono text-[11px] tracking-wider uppercase px-3.5 py-1.5 rounded-full border border-stone-800/80 bg-stone-950/50 backdrop-blur-md text-stone-300">
              Distributed Systems
            </span>
            <span className="font-mono text-[11px] tracking-wider uppercase px-3.5 py-1.5 rounded-full border border-violet-500/30 bg-violet-950/30 backdrop-blur-md text-violet-200">
              Agentic Intelligence
            </span>
            <span className="font-mono text-[11px] tracking-wider uppercase px-3.5 py-1.5 rounded-full border border-stone-800/80 bg-stone-950/50 backdrop-blur-md text-stone-300">
              Editorial UX
            </span>
          </div>
        </div>

        {/* CHAPTER 02: THE DISCOVERY (Revealed when mountain landscape settles) */}
        <div
          ref={discoveryContentRef}
          id="discovery"
          className="absolute inset-x-6 sm:inset-x-10 lg:inset-x-16 top-1/2 -translate-y-1/2 max-w-4xl opacity-0 pointer-events-none will-change-[transform,opacity]"
        >
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-6">
            <span className="w-8 h-[1px] bg-violet-400" />
            <span className="font-mono text-xs sm:text-[13px] tracking-[0.25em] uppercase text-violet-300 font-medium">
              02 / 07 — THE DISCOVERY
            </span>
          </div>

          {/* Heading */}
          <h2 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[1.08] tracking-[-0.03em] text-[#FAF8F5] mb-6 font-light">
            Hi, I&apos;m <br />
            <span className="font-medium text-violet-500 drop-shadow-[0_2px_18px_rgba(0,0,0,0.85)]">
              {PROFILE.shortName}.
            </span>
          </h2>

          {/* Supporting Text */}
          <p className="text-lg sm:text-xl md:text-2xl text-stone-200/95 max-w-2xl font-light leading-relaxed mb-10">
            A Computer Science graduate who loves turning data, algorithms and
            ideas into real, meaningful solutions.
          </p>

          {/* Editorial Visual Statement: I work across DATA · AI · SOFTWARE · EXPERIMENTATION */}
          <div className="space-y-4">
            <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-stone-400 block">
              {"// I WORK ACROSS"}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "DATA", desc: "Pipelines, schemas & analytics" },
                { label: "AI", desc: "Agentic RAG & reasoning models" },
                { label: "SOFTWARE", desc: "Distributed web architectures" },
                { label: "EXPERIMENTATION", desc: "Creative interaction craft" },
              ].map((domain) => (
                <div
                  key={domain.label}
                  className="p-4 rounded-2xl border border-white/[0.08] bg-stone-950/60 backdrop-blur-md group hover:border-violet-500/50 transition-all duration-300"
                >
                  <span className="font-mono text-xs font-bold tracking-widest text-violet-300 block mb-1 group-hover:text-violet-200">
                    {domain.label}
                  </span>
                  <span className="text-xs text-stone-400 font-light leading-snug block">
                    {domain.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Seamless Atmospheric Mist Transition into Chapter 03 */}
        <div className="absolute bottom-0 inset-x-0 h-44 bg-gradient-to-t from-[#09090b] via-[#09090b]/50 to-transparent pointer-events-none z-10" />
      </div>
      </div>
    </section>
  );
}
