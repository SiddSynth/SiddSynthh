"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EXPERIMENTS, Experiment } from "@/data/portfolioData";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function ExperimentsChapter() {
  const [activeExperiment, setActiveExperiment] = useState<Experiment>(EXPERIMENTS[1]); // Default to Generative UI for immediate interactive wow
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  // 1. Generative UI interactive schema morpher
  const [activeSchema, setActiveSchema] = useState<"minimal" | "analytical" | "executive">("analytical");

  // 2. Sub-millisecond scrub simulator state
  const [scrubPosition, setScrubPosition] = useState(50);
  const fpsValue = 60 - (scrubPosition % 2);

  // 3. Agent Swarm communication simulator
  const [swarmStep, setSwarmStep] = useState(2);
  const [isSwarmRunning, setIsSwarmRunning] = useState(false);

  const triggerSwarmSimulation = () => {
    setIsSwarmRunning(true);
    setSwarmStep(0);
    setTimeout(() => setSwarmStep(1), 400);
    setTimeout(() => setSwarmStep(2), 900);
    setTimeout(() => setIsSwarmRunning(false), 1200);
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
      id="experiments"
      className="relative z-20 min-h-screen bg-[#09090b] text-[#f4f4f6] px-6 sm:px-10 lg:px-16 py-32 overflow-hidden"
    >
      {/* CONTINUOUS ENVIRONMENTAL BACKGROUND: Chapter 05 Midnight Mountain Plateau */}
      <div
        ref={bgRef}
        className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden z-0"
      >
        <Image
          src="/images/experiments-bg.webp"
          alt="Midnight Mountain Ridge & Sea of Clouds"
          fill
          sizes="100vw"
          className="object-cover object-center opacity-45 mix-blend-screen scale-105 transform-gpu animate-ambient-drift"
        />
        {/* Seamless Atmospheric Mist Top Blend from Chapter 04 */}
        <div className="absolute top-0 inset-x-0 h-56 bg-gradient-to-b from-[#09090b] via-[#09090b]/60 to-transparent" />
        {/* Soft Radial Vignette */}
        <div className="absolute inset-0 bg-radial from-transparent via-[#09090b]/35 to-[#09090b]/85" />
        {/* Seamless Atmospheric Mist Bottom Blend into Chapter 06 */}
        <div className="absolute bottom-0 inset-x-0 h-56 bg-gradient-to-t from-[#09090b] via-[#09090b]/70 to-transparent" />
      </div>

      <div ref={contentRef} className="max-w-7xl mx-auto relative z-10 transition-opacity">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-16 pb-8 border-b border-stone-800/80">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-[1px] bg-violet-400" />
              <span className="font-mono text-xs sm:text-[13px] tracking-[0.25em] uppercase text-violet-300 font-medium">
                05 / 07 — THE EXPERIMENTS
              </span>
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#FAF8F5] font-light tracking-tight leading-[1.08]">
              Curiosity Labs &amp; <br />
              <span className="italic font-normal text-violet-300">
                Playable Prototypes.
              </span>
            </h2>
          </div>

          <p className="text-stone-400 text-sm sm:text-base max-w-md font-light leading-relaxed">
            Where I tinker without enterprise constraints. Explorations into local agent swarms, spatial product architecture, and generative UI schemas.
          </p>
        </div>

        {/* 4 Experiment Bento Grid Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {EXPERIMENTS.map((exp) => {
            const isSelected = activeExperiment.id === exp.id;
            return (
              <div
                key={exp.id}
                onClick={() => setActiveExperiment(exp)}
                className={`group rounded-3xl p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between border relative overflow-hidden ${
                  isSelected
                    ? "bg-[#12101a] border-violet-500/80 shadow-[0_0_25px_rgba(139,92,246,0.25)]"
                    : "bg-stone-950/60 border-stone-800/70 hover:border-stone-700 hover:bg-stone-900/40"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs text-violet-400 font-bold">
                      LAB #{exp.number}
                    </span>
                    <span
                      className={`font-mono text-[9px] tracking-widest px-2 py-0.5 rounded-full border uppercase ${
                        exp.status === "CONCEPT"
                          ? "border-amber-500/40 text-amber-300 bg-amber-950/30"
                          : exp.status === "EXPERIMENT"
                          ? "border-violet-500/40 text-violet-300 bg-violet-950/30"
                          : "border-emerald-500/40 text-emerald-300 bg-emerald-950/30"
                      }`}
                    >
                      {exp.status}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl text-stone-100 font-light mb-2">
                    {exp.title}
                  </h3>

                  <p className="text-stone-400 text-xs font-light leading-relaxed mb-4 line-clamp-2">
                    {exp.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-800/60 flex items-center justify-between text-[11px] font-mono text-stone-500">
                  <span>{exp.category}</span>
                  <span className={isSelected ? "text-violet-400 font-bold" : "text-stone-600"}>
                    {isSelected ? "ACTIVE ↗" : "INSPECT"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Playable Sandbox for Active Experiment */}
        <div className="p-8 sm:p-12 rounded-3xl border border-stone-800/90 bg-[#0d0d12] shadow-2xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left: Description & Takeaway */}
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-violet-400" />
                <span className="font-mono text-xs uppercase tracking-widest text-violet-300">
                  PLAYABLE SANDBOX // LAB {activeExperiment.number}
                </span>
              </div>

              <h3 className="font-serif text-3xl sm:text-4xl text-stone-100 font-light">
                {activeExperiment.title}
              </h3>

              <p className="text-stone-300 text-sm leading-relaxed font-light">
                {activeExperiment.description}
              </p>

              {/* Research Takeaway */}
              <div className="p-4 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-1.5">
                <span className="font-mono text-[10px] uppercase text-violet-400 font-semibold tracking-wider block">
                  RESEARCH TAKEAWAY:
                </span>
                <p className="text-stone-300 text-xs font-mono leading-relaxed">
                  {activeExperiment.takeaway}
                </p>
              </div>

              {/* Technology Tags */}
              <div className="flex flex-wrap gap-2 pt-2">
                {activeExperiment.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[11px] px-3 py-1 rounded-md bg-stone-900 border border-stone-800 text-stone-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: The Live Playable Sandbox */}
            <div className="lg:col-span-7">
              {/* PLAYABLE SANDBOX 1: Generative UI Schema Morpher */}
              {activeExperiment.id === "gen-ui" && (
                <div className="rounded-2xl border border-violet-500/40 bg-stone-950 p-6 space-y-5 shadow-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-800">
                    <span className="font-mono text-xs text-stone-300 font-semibold">
                      ZOD SCHEMA RUNTIME MORPHER
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(["minimal", "analytical", "executive"] as const).map((schema) => (
                        <button
                          key={schema}
                          onClick={() => setActiveSchema(schema)}
                          className={`font-mono text-[11px] px-2.5 py-1 rounded-lg border capitalize transition-all ${
                            activeSchema === schema
                              ? "bg-violet-950 border-violet-400 text-violet-200"
                              : "bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200"
                          }`}
                        >
                          {schema}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Morphing Component Container */}
                  <div className="min-h-[190px] flex items-center justify-center p-6 rounded-2xl border border-stone-800/80 bg-stone-900/30 transition-all duration-300">
                    {activeSchema === "minimal" && (
                      <div className="flex items-center gap-4 px-6 py-3.5 rounded-full bg-stone-900 border border-violet-500/50 shadow-[0_0_20px_rgba(139,92,246,0.2)]">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="font-mono text-xs text-stone-200">
                          Active Telemetry Stream // 1.2M Records Clean
                        </span>
                      </div>
                    )}

                    {activeSchema === "analytical" && (
                      <div className="w-full space-y-3">
                        <div className="flex justify-between font-mono text-xs text-stone-300">
                          <span>Latency Attribution:</span>
                          <span className="text-violet-400 font-bold">14.2ms P95</span>
                        </div>
                        <div className="w-full h-2 bg-stone-800 rounded-full overflow-hidden">
                          <div className="h-full bg-violet-400 w-3/4 rounded-full" />
                        </div>
                        <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[10px] text-stone-400">
                          <div className="p-2 rounded bg-stone-900 border border-stone-800">
                            CPU: 12%
                          </div>
                          <div className="p-2 rounded bg-stone-900 border border-stone-800">
                            MEM: 184MB
                          </div>
                          <div className="p-2 rounded bg-stone-900 border border-stone-800 text-emerald-400">
                            SLO: 99.9%
                          </div>
                        </div>
                      </div>
                    )}

                    {activeSchema === "executive" && (
                      <div className="w-full p-4 rounded-xl border border-stone-800 bg-stone-900/80 space-y-2">
                        <div className="font-mono text-[10px] uppercase text-violet-400 tracking-wider">
                          EXECUTIVE IMPACT OVERVIEW
                        </div>
                        <p className="font-serif text-lg text-stone-200 font-light">
                          Automated ticket dispatch reduced mean hardware downtime from 4.2 hours to 18 minutes.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="font-mono text-[10px] text-stone-500 flex justify-between">
                    <span>Validation: Zod Strict Object</span>
                    <span>Client Rendering: Zero Layout Thrash</span>
                  </div>
                </div>
              )}

              {/* PLAYABLE SANDBOX 2: Sub-Millisecond Scroll Scrub */}
              {activeExperiment.id === "scroll-canvas" && (
                <div className="rounded-2xl border border-violet-500/40 bg-stone-950 p-6 space-y-5 shadow-2xl">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                    <span className="font-mono text-xs text-stone-300 font-semibold">
                      VSYNC TICKER INTERACTIVE SCRUBBER
                    </span>
                    <span className="font-mono text-[11px] text-emerald-400 font-bold">
                      {fpsValue} FPS (16.6ms frame delta)
                    </span>
                  </div>

                  {/* Scrub Slider */}
                  <div className="space-y-3">
                    <div className="flex justify-between font-mono text-xs text-stone-400">
                      <span>DRAG TO SCRUB TIMELINE:</span>
                      <span className="text-violet-400 font-bold">{scrubPosition}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={scrubPosition}
                      onChange={(e) => setScrubPosition(Number(e.target.value))}
                      className="w-full accent-violet-500 cursor-pointer"
                    />
                  </div>

                  {/* Visualizer Simulation Frame */}
                  <div className="h-28 rounded-xl bg-stone-900/80 border border-stone-800 flex items-center justify-center relative overflow-hidden">
                    <div
                      className="absolute inset-y-0 w-1 bg-violet-400 shadow-[0_0_15px_rgba(139,92,246,0.8)]"
                      style={{ left: `${scrubPosition}%` }}
                    />
                    <span className="font-mono text-xs text-stone-500 uppercase tracking-widest pointer-events-none">
                      TICKER SYNCHRONIZED SEEK // TARGET: {(scrubPosition * 0.06).toFixed(2)}s
                    </span>
                  </div>
                </div>
              )}

              {/* PLAYABLE SANDBOX 3: Local Agent Swarms */}
              {activeExperiment.id === "agent-swarms" && (
                <div className="rounded-2xl border border-violet-500/40 bg-stone-950 p-6 space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                    <span className="font-mono text-xs text-stone-300 font-semibold">
                      AUTONOMOUS 3-NODE AGENT CONSTELLATION
                    </span>
                    <button
                      onClick={triggerSwarmSimulation}
                      disabled={isSwarmRunning}
                      className="font-mono text-[11px] px-3 py-1 rounded-lg border border-violet-500/40 bg-violet-950/60 text-violet-200 hover:bg-violet-900/70 transition-all"
                    >
                      {isSwarmRunning ? "Swarm Deliberating..." : "Dispatch Task ↺"}
                    </button>
                  </div>

                  <div className="space-y-2.5 font-mono text-xs">
                    <div
                      className={`p-3 rounded-xl border transition-all ${
                        swarmStep >= 0
                          ? "border-violet-500/60 bg-violet-950/30 text-violet-200"
                          : "border-stone-800 bg-stone-900/40 text-stone-500"
                      }`}
                    >
                      <span className="font-bold">AGENT_01 [COORDINATOR]:</span> Deconstructed analytical goal into 3 parallel sub-tasks.
                    </div>
                    <div
                      className={`p-3 rounded-xl border transition-all ${
                        swarmStep >= 1
                          ? "border-violet-500/60 bg-violet-950/30 text-violet-200"
                          : "border-stone-800 bg-stone-900/40 text-stone-500"
                      }`}
                    >
                      <span className="font-bold">AGENT_02 [ANALYST]:</span> Executed vector similarity retrieval against local SQLite embeddings.
                    </div>
                    <div
                      className={`p-3 rounded-xl border transition-all ${
                        swarmStep >= 2
                          ? "border-emerald-500/60 bg-emerald-950/30 text-emerald-200"
                          : "border-stone-800 bg-stone-900/40 text-stone-500"
                      }`}
                    >
                      <span className="font-bold">AGENT_03 [CRITIC]:</span> Verified consistency &amp; merged consensus response without human loop.
                    </div>
                  </div>
                </div>
              )}

              {/* PLAYABLE SANDBOX 4: GameVault */}
              {activeExperiment.id === "gamevault" && (
                <div className="rounded-2xl border border-violet-500/40 bg-stone-950 p-6 space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                    <span className="font-mono text-xs text-stone-300 font-semibold">
                      TACTILE SPATIAL SHELF RUNTIME
                    </span>
                    <span className="font-mono text-[10px] text-violet-400">
                      WEBGL ACCELERATED
                    </span>
                  </div>

                  <div className="p-6 rounded-xl border border-stone-800 bg-[#0a0a0f] space-y-3">
                    <div className="font-mono text-xs text-stone-300 flex justify-between">
                      <span>Shader Pass: Bloom + Scanline</span>
                      <span className="text-emerald-400">Active (60fps)</span>
                    </div>
                    <p className="font-serif text-stone-300 text-sm font-light leading-relaxed">
                      Tactile spatial game shelves mapping real-time mouse delta to 3D perspective tilt and dynamic lighting reflections.
                    </p>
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
