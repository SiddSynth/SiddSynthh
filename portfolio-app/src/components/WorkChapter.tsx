"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS, Project } from "@/data/portfolioData";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function WorkChapter() {
  const [activeProject, setActiveProject] = useState<Project>(PROJECTS[0]);
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  // Mouse spotlight position for card edge illumination
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  // State for QueryMate interactive simulator
  const [queryPromptIndex, setQueryPromptIndex] = useState(0);
  const [isQueryExecuting, setIsQueryExecuting] = useState(false);
  const [queryExecutionTime, setQueryExecutionTime] = useState(18.4);

  const queryPrompts = [
    {
      label: "Cohort Retention",
      prompt: "Show me Q3 monthly retention cohorts and churn risk for enterprise accounts.",
      sql: `SELECT 
  DATE_TRUNC('month', signup_date) AS cohort,
  COUNT(user_id) AS cohort_size,
  ROUND(AVG(retention_90d) * 100, 1) AS retention_pct,
  ROUND(SUM(mrr_loss), 2) AS churn_risk_usd
FROM analytics.enterprise_cohorts
WHERE tier = 'ENTERPRISE'
GROUP BY 1 ORDER BY 1 DESC LIMIT 4;`,
      results: [
        { cohort: "2026-09", size: "142 accts", retention: "94.2%", risk: "$1,200", bar: 94 },
        { cohort: "2026-08", size: "128 accts", retention: "91.8%", risk: "$3,450", bar: 91 },
        { cohort: "2026-07", size: "115 accts", retention: "88.4%", risk: "$5,100", bar: 88 },
        { cohort: "2026-06", size: "109 accts", retention: "86.1%", risk: "$6,800", bar: 86 },
      ],
    },
    {
      label: "Revenue Attribution",
      prompt: "Find top 3 customer acquisition channels ranked by 6-month LTV to CAC ratio.",
      sql: `SELECT 
  acquisition_channel,
  ROUND(AVG(ltv_usd), 0) AS avg_ltv,
  ROUND(AVG(cac_usd), 0) AS avg_cac,
  ROUND(AVG(ltv_usd) / NULLIF(AVG(cac_usd), 0), 2) AS ltv_cac_ratio
FROM data_warehouse.mktg_attribution
GROUP BY 1 HAVING COUNT(*) > 500
ORDER BY ltv_cac_ratio DESC LIMIT 3;`,
      results: [
        { cohort: "Organic Search", size: "1.8k users", retention: "4.8x Ratio", risk: "Top LTV", bar: 96 },
        { cohort: "Direct / Developer Docs", size: "1.2k users", retention: "4.1x Ratio", risk: "Low CAC", bar: 82 },
        { cohort: "Partner Integrations", size: "840 users", retention: "3.4x Ratio", risk: "Stable", bar: 68 },
      ],
    },
    {
      label: "Anomaly Spike",
      prompt: "Detect anomalous query latency spikes above 200ms in the last 24 hours.",
      sql: `SELECT 
  service_endpoint,
  COUNT(*) AS total_calls,
  PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY latency_ms) AS p99_latency
FROM telemetry.api_gateway_logs
WHERE timestamp >= NOW() - INTERVAL '24 hours'
GROUP BY 1 HAVING PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY latency_ms) > 200;`,
      results: [
        { cohort: "/v1/rag/vector-search", size: "28k reqs", retention: "248ms", risk: "P99 Spike", bar: 78 },
        { cohort: "/v2/billing/sync", size: "14k reqs", retention: "215ms", risk: "DB Lock", bar: 72 },
      ],
    },
  ];

  const handleRunQuery = (idx: number) => {
    setQueryPromptIndex(idx);
    setIsQueryExecuting(true);
    const baseTimes = [18.4, 23.6, 16.9];
    const simulatedTime = baseTimes[idx % baseTimes.length];
    setQueryExecutionTime(simulatedTime);
    setTimeout(() => {
      setIsQueryExecuting(false);
    }, 380);
  };

  // State for EV Charger interactive simulator
  const [chargerState, setChargerState] = useState<"IDLE" | "CHARGING" | "FAULT">("CHARGING");
  const [chargingPower, setChargingPower] = useState(142.5);
  const [energyDelivered, setEnergyDelivered] = useState(48.2);
  const [ticketStatus, setTicketStatus] = useState<string | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (chargerState === "CHARGING") {
      interval = setInterval(() => {
        setChargingPower((prev) => +(140 + ((prev * 13) % 4.5)).toFixed(1));
        setEnergyDelivered((prev) => +(prev + 0.05).toFixed(2));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [chargerState]);

  const handleSimulateFault = () => {
    setChargerState("FAULT");
    setChargingPower(0);
    setTicketStatus("AUTO-TICKET #TK-8942 DISPATCHED TO FIELD OPS (120ms SLA)");
  };

  const handleResetCharger = () => {
    setChargerState("CHARGING");
    setChargingPower(142.5);
    setTicketStatus(null);
  };

  // State for Agentic RAG simulator
  const [ragStep, setRagStep] = useState(2);
  const [isRagEvaluating, setIsRagEvaluating] = useState(false);

  const triggerRagEvaluation = () => {
    setIsRagEvaluating(true);
    setRagStep(0);
    setTimeout(() => setRagStep(1), 500);
    setTimeout(() => setRagStep(2), 1100);
    setTimeout(() => setIsRagEvaluating(false), 1400);
  };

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
      id="work"
      className="relative z-20 min-h-screen bg-[#09090b] text-[#f4f4f6] px-6 sm:px-10 lg:px-16 py-32 overflow-hidden"
    >
      {/* CONTINUOUS ENVIRONMENTAL BACKGROUND: Chapter 03 Twilight Mountain Terrace */}
      <div
        ref={bgRef}
        className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden z-0"
      >
        <Image
          src="/images/work-bg.webp"
          alt="Twilight Mountain Landscape"
          fill
          sizes="100vw"
          priority
          className="object-cover object-top opacity-55 mix-blend-screen scale-105 transform-gpu animate-ambient-drift"
        />
        {/* Seamless Atmospheric Mist Top Blend from Chapter 02 */}
        <div className="absolute top-0 inset-x-0 h-56 bg-gradient-to-b from-[#09090b] via-[#09090b]/60 to-transparent" />
        {/* Soft Radial Vignette for Content Legibility */}
        <div className="absolute inset-0 bg-radial from-transparent via-[#09090b]/30 to-[#09090b]/85" />
        {/* Seamless Atmospheric Mist Bottom Blend into Chapter 04 */}
        <div className="absolute bottom-0 inset-x-0 h-56 bg-gradient-to-t from-[#09090b] via-[#09090b]/70 to-transparent" />
      </div>

      <div ref={contentRef} className="max-w-7xl mx-auto relative z-10 transition-opacity">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-16 pb-8 border-b border-stone-800/80">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-[1px] bg-violet-400" />
              <span className="font-mono text-xs sm:text-[13px] tracking-[0.25em] uppercase text-violet-300 font-medium">
                03 / 07 — THE WORK
              </span>
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#FAF8F5] font-light tracking-tight leading-[1.08]">
              Verified Systems &amp; <br />
              <span className="italic font-normal text-violet-300">
                Architectural Artifacts.
              </span>
            </h2>
          </div>

          <p className="text-stone-400 text-sm sm:text-base max-w-md font-light leading-relaxed">
            Not speculative mockups or conceptual designs. Real software systems spanning distributed backends,
            agentic RAG pipelines, and conversational analytics.
          </p>
        </div>

        {/* Project Selector Rail (Editorial Horizontal Switcher) */}
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-4 mb-10 scrollbar-none">
          {PROJECTS.map((proj) => {
            const isSelected = activeProject.id === proj.id;
            return (
              <button
                key={proj.id}
                onClick={() => setActiveProject(proj)}
                className={`group shrink-0 px-4 sm:px-5 py-2.5 rounded-2xl font-mono text-xs tracking-wider transition-all duration-300 flex items-center gap-3 border ${
                  isSelected
                    ? "bg-violet-950/60 border-violet-500/70 text-white shadow-[0_0_25px_rgba(139,92,246,0.25)]"
                    : "bg-stone-950/50 border-stone-800/80 text-stone-400 hover:text-stone-200 hover:border-stone-700"
                }`}
              >
                <span className={isSelected ? "text-violet-400 font-bold" : "text-stone-500"}>
                  {proj.number}
                </span>
                <span className="font-medium">{proj.title.split("—")[0].trim()}</span>
              </button>
            );
          })}
        </div>

        {/* Asymmetrical Project Artifact Card (Deep Dive Display with Cursor Spotlight) */}
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          data-cursor="EXPLORE"
          className="relative rounded-3xl border border-stone-800/90 bg-[#0d0d12] p-8 sm:p-12 lg:p-14 overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.8)] transition-all duration-500"
          style={{
            backgroundImage: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(139, 92, 246, 0.08), transparent 80%)`,
          }}
        >
          {/* Ambient Corner Atmosphere */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start relative z-10">
            {/* Left Column: Narrative, Problem/Solution & Tech Envelope */}
            <div className="lg:col-span-6 space-y-8">
              {/* Category & Status */}
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="px-3 py-1 rounded-full border border-violet-500/40 bg-violet-950/40 text-violet-300 font-medium tracking-widest uppercase">
                  {activeProject.category}
                </span>
                <span className="text-stone-500">•</span>
                <span className="text-stone-400 font-medium">PROJECT {activeProject.number} OF 05</span>
              </div>

              {/* Title & Tagline */}
              <div>
                <h3 className="font-serif text-3xl sm:text-4xl md:text-5xl text-stone-100 font-light tracking-tight mb-3">
                  {activeProject.title}
                </h3>
                <p className="text-violet-300/90 font-mono text-xs sm:text-sm tracking-wide">
                  {activeProject.tagline}
                </p>
              </div>

              {/* Description */}
              <p className="text-stone-300 text-sm sm:text-base font-light leading-relaxed">
                {activeProject.description}
              </p>

              {/* Problem vs Solution Split */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 sm:p-5 rounded-2xl bg-stone-950/80 border border-stone-800/80">
                  <span className="font-mono text-[10px] tracking-widest uppercase text-amber-300/90 block mb-2 font-semibold">
                    The Problem
                  </span>
                  <p className="text-stone-400 text-xs sm:text-[13px] leading-relaxed font-light">
                    {activeProject.problem}
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-violet-950/30 border border-violet-500/30">
                  <span className="font-mono text-[10px] tracking-widest uppercase text-violet-300 block mb-2 font-semibold">
                    What I Engineered
                  </span>
                  <p className="text-stone-200 text-xs sm:text-[13px] leading-relaxed font-light">
                    {activeProject.solution}
                  </p>
                </div>
              </div>

              {/* Tech Stack Chips */}
              <div>
                <span className="font-mono text-[10px] tracking-widest uppercase text-stone-500 block mb-3">
                  TECHNOLOGY ENVELOPE
                </span>
                <div className="flex flex-wrap gap-2">
                  {activeProject.technologies.map((t) => (
                    <span
                      key={t}
                      className="px-3 py-1 rounded-md font-mono text-[11px] bg-stone-900/90 border border-stone-800 text-stone-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Links */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-violet-400/60 bg-violet-600/30 hover:bg-violet-600/50 text-white font-mono text-xs uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(139,92,246,0.3)]"
                  >
                    <span>Launch Live System</span>
                    <span>↗</span>
                  </a>
                )}

                <a
                  href={activeProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-stone-700 hover:border-stone-500 bg-stone-900/80 hover:bg-stone-800 text-stone-200 hover:text-white font-mono text-xs uppercase tracking-widest transition-all"
                >
                  <span>Inspect Code (GitHub)</span>
                  <span>↗</span>
                </a>
              </div>
            </div>

            {/* Right Column: Live Interactive Architecture Simulator */}
            <div className="lg:col-span-6 space-y-6">
              {/* Telemetry Benchmarks Ribbon */}
              <div className="rounded-2xl border border-stone-800/80 bg-stone-950/80 p-5">
                <div className="flex items-center justify-between pb-3 border-b border-stone-800/80 mb-3">
                  <span className="font-mono text-[10px] tracking-widest uppercase text-stone-400">
                    BENCHMARK TELEMETRY
                  </span>
                  <span className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE SIGNAL
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {activeProject.metrics.map((m) => (
                    <div key={m.label} className="p-2.5 rounded-xl bg-stone-900/60 border border-stone-800/60">
                      <span className="text-stone-500 font-mono text-[9px] uppercase block tracking-wider mb-1">
                        {m.label}
                      </span>
                      <span className="text-violet-300 font-mono text-xs sm:text-[13px] font-semibold block truncate">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* SIMULATOR 1: QueryMate AI (In-Memory DuckDB & SQL Runner) */}
              {activeProject.id === "querymate" && (
                <div className="rounded-2xl border border-violet-500/40 bg-stone-950/95 overflow-hidden shadow-2xl">
                  {/* Terminal Header */}
                  <div className="px-4 py-3 bg-stone-900/80 border-b border-stone-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                      <span className="font-mono text-[11px] text-stone-400 ml-2">
                        querymate-duckdb-sandbox.sql
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-violet-400 uppercase tracking-wider">
                      INTERACTIVE REPL
                    </span>
                  </div>

                  {/* Prompt Preset Selector */}
                  <div className="p-4 border-b border-stone-800/80 bg-stone-950">
                    <span className="font-mono text-[10px] uppercase text-stone-500 tracking-wider block mb-2">
                      {"// SELECT NATURAL LANGUAGE PROMPT TO TEST:"}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {queryPrompts.map((q, idx) => (
                        <button
                          key={q.label}
                          onClick={() => handleRunQuery(idx)}
                          className={`font-mono text-[11px] px-3 py-1.5 rounded-lg border transition-all ${
                            queryPromptIndex === idx
                              ? "bg-violet-950/80 border-violet-400 text-violet-200 shadow-[0_0_12px_rgba(139,92,246,0.3)]"
                              : "bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200"
                          }`}
                        >
                          {q.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SQL Code View */}
                  <div className="p-4 font-mono text-xs bg-stone-950/90 text-stone-300 leading-relaxed overflow-x-auto">
                    <div className="text-stone-500 text-[10px] mb-1">
                      -- Input: &quot;{queryPrompts[queryPromptIndex].prompt}&quot;
                    </div>
                    <pre className="text-violet-300/90 whitespace-pre font-mono text-[11px]">
                      {queryPrompts[queryPromptIndex].sql}
                    </pre>
                  </div>

                  {/* Execution Bar & Execution Telemetry */}
                  <div className="px-4 py-2.5 bg-stone-900/60 border-t border-b border-stone-800/80 flex items-center justify-between font-mono text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="text-stone-300">
                        {isQueryExecuting ? "Executing DuckDB memory thread..." : "Status: 200 OK (Clean)"}
                      </span>
                    </div>
                    <span className="text-violet-400 font-bold">
                      {isQueryExecuting ? "..." : `${queryExecutionTime} ms`}
                    </span>
                  </div>

                  {/* Dynamic Query Result Cohort Visualization */}
                  <div className="p-4 bg-stone-950 space-y-2.5">
                    <span className="font-mono text-[10px] uppercase text-stone-500 tracking-wider block mb-1">
                      SYNTHESIZED ANALYTIC COHORT STREAM:
                    </span>
                    {queryPrompts[queryPromptIndex].results.map((res) => (
                      <div key={res.cohort} className="space-y-1">
                        <div className="flex justify-between font-mono text-[11px] text-stone-300">
                          <span>{res.cohort}</span>
                          <span className="text-stone-400">{res.size}</span>
                          <span className="text-violet-300 font-medium">{res.retention}</span>
                        </div>
                        <div className="w-full h-1.5 bg-stone-900 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-violet-500 to-indigo-400 rounded-full transition-all duration-500"
                            style={{ width: `${res.bar}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SIMULATOR 2: EV Charger Operations Platform (OCPP Protocol & Dispatcher) */}
              {activeProject.id === "ev-charger" && (
                <div className="rounded-2xl border border-violet-500/40 bg-stone-950/95 overflow-hidden shadow-2xl">
                  {/* Station Protocol Header */}
                  <div className="px-4 py-3 bg-stone-900/80 border-b border-stone-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span className="font-mono text-[11px] text-stone-300 font-semibold">
                        STATION-BLR-048 // DC FAST CCS-2
                      </span>
                    </div>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-emerald-500/40 bg-emerald-950/40 text-emerald-300">
                      OCPP 2.0.1 CONNECTED
                    </span>
                  </div>

                  {/* Live Meter Gauges */}
                  <div className="p-5 grid grid-cols-2 gap-4 border-b border-stone-800/80 bg-stone-950">
                    <div className="p-4 rounded-xl bg-stone-900/70 border border-stone-800">
                      <span className="font-mono text-[10px] text-stone-500 uppercase tracking-widest block mb-1">
                        ACTIVE DISPATCH RATE
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-2xl sm:text-3xl font-bold text-violet-300">
                          {chargingPower}
                        </span>
                        <span className="font-mono text-xs text-stone-400">kW</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-stone-900/70 border border-stone-800">
                      <span className="font-mono text-[10px] text-stone-500 uppercase tracking-widest block mb-1">
                        ENERGY DELIVERED
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-2xl sm:text-3xl font-bold text-stone-200">
                          {energyDelivered}
                        </span>
                        <span className="font-mono text-xs text-stone-400">kWh</span>
                      </div>
                    </div>
                  </div>

                  {/* Fault Alert Banner if Active */}
                  {ticketStatus && (
                    <div className="px-4 py-3 bg-rose-950/60 border-b border-rose-500/40 flex items-center gap-2 font-mono text-[11px] text-rose-300">
                      <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                      <span>{ticketStatus}</span>
                    </div>
                  )}

                  {/* Interactive Control Bus */}
                  <div className="p-4 bg-stone-950 space-y-3">
                    <span className="font-mono text-[10px] uppercase text-stone-500 tracking-wider block">
                      {"// OPERATOR INTERACTION BUS:"}
                    </span>
                    <div className="flex flex-wrap gap-3">
                      {chargerState === "CHARGING" ? (
                        <button
                          onClick={handleSimulateFault}
                          className="px-4 py-2 rounded-xl border border-rose-500/50 bg-rose-950/40 hover:bg-rose-900/60 text-rose-200 font-mono text-xs transition-all"
                        >
                          Simulate Hardware Fault ⚡
                        </button>
                      ) : (
                        <button
                          onClick={handleResetCharger}
                          className="px-4 py-2 rounded-xl border border-emerald-500/50 bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-200 font-mono text-xs transition-all"
                        >
                          Clear Error &amp; Resume Charge ↺
                        </button>
                      )}
                      <span className="font-mono text-[11px] text-stone-500 flex items-center">
                        Heartbeat interval: 1,000ms
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* SIMULATOR 3: Agentic RAG Financial Analyst */}
              {activeProject.id === "finance-analyst" && (
                <div className="rounded-2xl border border-violet-500/40 bg-stone-950/95 p-5 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                    <span className="font-mono text-xs text-stone-300 font-semibold">
                      MULTI-AGENT FINANCIAL REASONING GRAPH
                    </span>
                    <button
                      onClick={triggerRagEvaluation}
                      disabled={isRagEvaluating}
                      className="font-mono text-[11px] px-3 py-1 rounded-lg border border-violet-500/40 bg-violet-950/60 text-violet-200 hover:bg-violet-900/70 transition-all"
                    >
                      {isRagEvaluating ? "Synthesizing..." : "Run Agent Step ↺"}
                    </button>
                  </div>

                  {/* Reasoning Pipeline Stages */}
                  <div className="space-y-3 font-mono text-xs">
                    <div
                      className={`p-3 rounded-xl border transition-all ${
                        ragStep >= 0
                          ? "border-violet-500/60 bg-violet-950/30 text-violet-200"
                          : "border-stone-800/80 bg-stone-900/40 text-stone-500"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold">AGENT 01: Hybrid Semantic Retrieval</span>
                        <span>{ragStep >= 0 ? "✓ 28 Chunks Filtered" : "Pending"}</span>
                      </div>
                      <p className="text-[11px] text-stone-400">
                        ChromaDB vector search + BM25 keyword matching across 1,308 document chunks.
                      </p>
                    </div>

                    <div
                      className={`p-3 rounded-xl border transition-all ${
                        ragStep >= 1
                          ? "border-violet-500/60 bg-violet-950/30 text-violet-200"
                          : "border-stone-800/80 bg-stone-900/40 text-stone-500"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold">AGENT 02: Math &amp; Ratio Verifier</span>
                        <span>{ragStep >= 1 ? "✓ Precision Verified" : "Pending"}</span>
                      </div>
                      <p className="text-[11px] text-stone-400">
                        Python deterministic sandbox calculates EBITDA margin (32.4%) without LLM hallucinations.
                      </p>
                    </div>

                    <div
                      className={`p-3 rounded-xl border transition-all ${
                        ragStep >= 2
                          ? "border-emerald-500/60 bg-emerald-950/30 text-emerald-200"
                          : "border-stone-800/80 bg-stone-900/40 text-stone-500"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold">AGENT 03: Executive Synthesis</span>
                        <span>{ragStep >= 2 ? "✓ Citation Linked" : "Pending"}</span>
                      </div>
                      <p className="text-[11px] text-stone-300">
                        Synthesizes answer with exact filing footnotes and provenance tracing.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* SIMULATOR 4 & 5: GovOne & Superstore Clean Blueprint Telemetry */}
              {(activeProject.id === "govone" || activeProject.id === "superstore-analytics") && (
                <div className="rounded-2xl border border-stone-800/90 bg-stone-950/95 p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                    <span className="font-mono text-xs text-stone-300 font-semibold">
                      ARCHITECTURAL PIPELINE OVERVIEW
                    </span>
                    <span className="font-mono text-[10px] text-emerald-400">
                      OPTIMIZED PRODUCTION FLOW
                    </span>
                  </div>

                  <div className="space-y-3 font-mono text-xs">
                    <div className="p-3.5 rounded-xl bg-stone-900/60 border border-stone-800">
                      <span className="text-violet-400 text-[10px] uppercase block mb-1">
                        INGESTION &amp; ROUTING
                      </span>
                      <p className="text-stone-300 text-[11px] leading-relaxed">
                        {activeProject.id === "govone"
                          ? "Scalable Express.js gateway balancing incoming citizen requests across department microservices."
                          : "Extract-Transform-Load pipeline cleaning multi-table retail transactional records across 9,994 entries ($2.30M dataset)."}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-stone-900/60 border border-stone-800">
                      <span className="text-violet-400 text-[10px] uppercase block mb-1">
                        ANALYTICAL PROCESSING
                      </span>
                      <p className="text-stone-300 text-[11px] leading-relaxed">
                        {activeProject.id === "govone"
                          ? "MongoDB indexed document store ensuring sub-100ms status retrieval and document verification."
                          : "ML sales forecasting (Random Forest RMSE: 677, Prophet) + interactive Power BI dashboard tracking margin loss."}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
