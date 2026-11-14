"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SYSTEM_STAGES } from "@/data/portfolioData";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function SystemChapter() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  const stageLogs = [
    {
      code: "INIT_HYPOTHESIS_01",
      logs: [
        "Identified core bottleneck in distributed telemetry collection.",
        "Formulated testable architectural requirements with sub-second SLA.",
        "Defined schema boundaries and state machine transitions.",
      ],
      metric: "HYPOTHESIS CONFIDENCE: 98.4%",
    },
    {
      code: "SCHEMA_INGEST_02",
      logs: [
        "Connected PostgreSQL serverless pools via Neon driver.",
        "Validated relational integrity against 1.2M historical records.",
        "Synthesized in-memory DuckDB sandbox schema for instant analytical querying.",
      ],
      metric: "ZERO UNINDEXED TABLE SCANS",
    },
    {
      code: "AGENTIC_LOOP_03",
      logs: [
        "Orchestrated LangChain multi-step reasoning agent with Gemini models.",
        "Embedded document chunks into Pinecone vector space with hybrid search.",
        "Enforced guardrails preventing numerical hallucinations.",
      ],
      metric: "RETRIEVAL RELEVANCE: 0.94 P95",
    },
    {
      code: "SYSTEM_COMPOSE_04",
      logs: [
        "Structured modular NestJS controllers with TypeORM persistence.",
        "Implemented secure JWT authentication and role-based access control.",
        "Deployed Next.js App Router client with responsive editorial layouts.",
      ],
      metric: "BUILD TIME: 2.1s (TURBOPACK)",
    },
    {
      code: "LOAD_STRESS_05",
      logs: [
        "Simulated 50 concurrent DC Fast charging session heartbeats.",
        "Validated graceful fallback under simulated network partition errors.",
        "Refactored memory leaks and reduced idle memory footprint by 40%.",
      ],
      metric: "FAULT RECOVERY: < 140ms",
    },
    {
      code: "PROD_OBSERVE_06",
      logs: [
        "Shipped to Vercel production edge with automated health monitoring.",
        "Automated operational ticket creation on hardware fault detection.",
        "Achieved observable 99.9% uptime with real-time telemetry streaming.",
      ],
      metric: "SLO ADHERENCE: 99.9% LIVE",
    },
  ];

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Smooth Fade-In on Scroll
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

  return (
    <section
      ref={sectionRef}
      id="system"
      className="relative z-20 min-h-screen bg-[#09090b] text-[#f4f4f6] px-6 sm:px-10 lg:px-16 py-32 overflow-hidden"
    >
      {/* CONTINUOUS ENVIRONMENTAL BACKGROUND: Chapter 04 Midnight Canyon & Conduit Fissures */}
      <div
        ref={bgRef}
        className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden z-0"
      >
        <Image
          src="/images/system-bg.webp"
          alt="Midnight Mountain Canyon"
          fill
          sizes="100vw"
          className="object-cover object-center opacity-45 mix-blend-screen scale-105 transform-gpu animate-ambient-drift"
        />
        {/* Seamless Atmospheric Mist Top Blend from Chapter 03 */}
        <div className="absolute top-0 inset-x-0 h-56 bg-gradient-to-b from-[#09090b] via-[#09090b]/60 to-transparent" />
        {/* Soft Radial Vignette */}
        <div className="absolute inset-0 bg-radial from-transparent via-[#09090b]/35 to-[#09090b]/85" />
        {/* Seamless Atmospheric Mist Bottom Blend into Chapter 05 */}
        <div className="absolute bottom-0 inset-x-0 h-56 bg-gradient-to-t from-[#09090b] via-[#09090b]/70 to-transparent" />
      </div>

      <div ref={contentRef} className="max-w-7xl mx-auto space-y-24 relative z-10 transition-opacity">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-16 pb-8 border-b border-stone-800/80">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-[1px] bg-violet-400" />
              <span className="font-mono text-xs sm:text-[13px] tracking-[0.25em] uppercase text-violet-300 font-medium">
                04 / 07 — THE SYSTEM
              </span>
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#FAF8F5] font-light tracking-tight leading-[1.08]">
              How Ideas Transform into <br />
              <span className="italic font-normal text-violet-300">
                Resilient Architecture.
              </span>
            </h2>
          </div>

          <p className="text-stone-400 text-sm sm:text-base max-w-md font-light leading-relaxed">
            I don&apos;t build by intuition alone. Here is the disciplined lifecycle connecting raw curiosity to observable production impact.
          </p>
        </div>

        {/* 1. INTERACTIVE CONDUIT BUS (The Connected Signal Rail) */}
        <div className="mb-12 p-6 sm:p-8 rounded-3xl border border-stone-800/90 bg-[#0d0d12] shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between pb-6 border-b border-stone-800/80 mb-6 font-mono text-xs">
            <span className="text-stone-400 uppercase tracking-widest text-[11px]">
              TRANSFORMATION CONDUIT // SELECT STAGE TO INSPECT:
            </span>
            <span className="text-violet-400 text-[11px] font-semibold">
              STAGE {SYSTEM_STAGES[activeStep].step} OF 06
            </span>
          </div>

          {/* Stepper Rail */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
            {SYSTEM_STAGES.map((stg, i) => {
              const isSelected = activeStep === i;
              return (
                <button
                  key={stg.step}
                  onClick={() => setActiveStep(i)}
                  className={`text-left p-3.5 rounded-2xl border transition-all duration-300 relative ${
                    isSelected
                      ? "bg-violet-950/60 border-violet-500/80 text-white shadow-[0_0_20px_rgba(139,92,246,0.3)]"
                      : "bg-stone-900/40 border-stone-800/80 text-stone-400 hover:text-stone-200 hover:border-stone-700"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-violet-400">
                      {stg.step}
                    </span>
                    <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-400">
                      {stg.label}
                    </span>
                  </div>
                  <div className="font-serif text-lg font-light text-stone-200 truncate">
                    {stg.name}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Stage Deep Inspection Terminal */}
          <div className="rounded-2xl border border-stone-800 bg-stone-950/90 p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full border border-violet-500/30 bg-violet-950/40 text-violet-300 font-mono text-[11px] uppercase tracking-wider">
                  {SYSTEM_STAGES[activeStep].step} {"//"} {SYSTEM_STAGES[activeStep].name}
                </span>
                <span className="font-mono text-xs text-stone-500">•</span>
                <span className="font-mono text-xs text-emerald-400">
                  {stageLogs[activeStep].metric}
                </span>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl text-stone-100 font-light">
                {SYSTEM_STAGES[activeStep].heading}
              </h3>

              <p className="text-stone-300 text-sm leading-relaxed font-light">
                {SYSTEM_STAGES[activeStep].description}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] uppercase text-stone-500 tracking-wider mr-2">
                  DISCIPLINE STACK:
                </span>
                {SYSTEM_STAGES[activeStep].tech.map((t) => (
                  <span
                    key={t}
                    className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-stone-900 border border-stone-800 text-stone-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Simulated Architecture Terminal Logs */}
            <div className="lg:col-span-5 rounded-xl border border-stone-800 bg-[#08080b] p-5 font-mono text-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-stone-800/80 text-[10px] text-stone-400">
                <span>SYSTEM_TELEMETRY.LOG</span>
                <span className="text-violet-400">{stageLogs[activeStep].code}</span>
              </div>

              <div className="space-y-2 text-stone-400 text-[11px]">
                {stageLogs[activeStep].logs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-violet-500 shrink-0 font-bold">›</span>
                    <span className="leading-relaxed">{log}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between text-[10px]">
                <span className="text-stone-500 uppercase">STAGE DELIVERABLE:</span>
                <span className="text-violet-300 font-medium truncate max-w-[200px]">
                  {SYSTEM_STAGES[activeStep].deliverable}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Philosophy Statement */}
        <div className="p-8 sm:p-10 rounded-3xl border border-stone-800/60 bg-gradient-to-r from-stone-950 via-stone-900/40 to-stone-950 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-[10px] tracking-widest uppercase text-violet-400 block font-semibold">
              {"// ARCHITECTURAL CREED"}
            </span>
            <p className="font-serif text-xl sm:text-2xl text-stone-200 font-light italic leading-snug">
              &quot;Quality software is not built by chance. It is the residue of continuous architectural discipline, tight feedback loops, and respect for edge cases.&quot;
            </p>
          </div>
          <div className="shrink-0 font-mono text-xs text-stone-400 border border-stone-800 rounded-xl px-4 py-2 bg-stone-900/60">
            SYSTEM DISCIPLINE // PRODUCTION TESTED
          </div>
        </div>
      </div>
    </section>
  );
}
