"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import EVTelemetryDemo from "./EVTelemetryDemo";
import Image from "next/image";
import { PROJECTS, Project } from "@/data/portfolioData";

const demoLoading = () => (
  <p role="status" className="min-h-40 rounded-2xl border border-stone-800 p-5 text-stone-300">Loading demo…</p>
);
const QueryMateDemo = dynamic(() => import("./QueryMateDemo"), { loading: demoLoading });
const FinancialReasoningDemo = dynamic(() => import("./FinancialReasoningDemo"), { loading: demoLoading });

export default function WorkChapter() {
  const [activeProject, setActiveProject] = useState<Project>(PROJECTS[0]);
  const [openedDemos, setOpenedDemos] = useState<Set<string>>(() => new Set());

  const selectProject = (project: Project) => {
    setActiveProject(project);
    if (project.id === "querymate" || project.id === "finance-analyst") {
      setOpenedDemos(opened => opened.has(project.id) ? opened : new Set(opened).add(project.id));
    }
  };

  return (
    <section
      id="work"
      className="scenic-chapter relative z-20 min-h-screen bg-[#09090b] text-[#f4f4f6] px-6 sm:px-10 lg:px-16 py-32 overflow-hidden"
    >
      {/* CONTINUOUS ENVIRONMENTAL BACKGROUND: Chapter 03 Twilight Mountain Terrace */}
      <div className="scenic-background absolute inset-0 pointer-events-none z-0" aria-hidden="true">
        <Image
          src="/images/work-bg.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-top opacity-55 scenic-parallax"
        />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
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
              Selected <br />
              <span className="italic font-normal text-violet-300">
                projects.
              </span>
            </h2>
          </div>

          <p className="text-stone-400 text-sm sm:text-base max-w-md font-light leading-relaxed">
            From EV charging operations to tools for testing AI and producing podcasts.
          </p>
        </div>

        {/* Project Selector Rail (Editorial Horizontal Switcher) */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-8">
          {PROJECTS.map((proj) => {
            const isSelected = activeProject.id === proj.id;
            return (
              <button
                key={proj.id}
                aria-pressed={isSelected}
                onClick={() => selectProject(proj)}
                className={`group shrink-0 px-4 sm:px-5 py-2.5 rounded-2xl font-mono text-xs tracking-wider transition-colors duration-300 flex items-center gap-3 border ${
                  isSelected
                    ? "bg-violet-950/60 border-violet-500/70 text-white"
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
          className="relative rounded-2xl border border-stone-800/90 bg-[#0d0d12] p-5 sm:p-10 lg:p-12 overflow-hidden"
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
                <span className="text-stone-400 font-medium">
                  PROJECT {activeProject.number} OF {String(PROJECTS.length).padStart(2, "0")}
                </span>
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
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-violet-400/60 bg-violet-600/30 hover:bg-violet-600/50 text-white font-mono text-xs uppercase tracking-widest transition-colors"
                  >
                    <span>View Demo</span>
                    <span>↗</span>
                  </a>
                )}

                <a
                  href={activeProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-stone-700 hover:border-stone-500 bg-stone-900/80 hover:bg-stone-800 text-stone-200 hover:text-white font-mono text-xs uppercase tracking-widest transition-colors"
                >
                  <span>Inspect Code (GitHub)</span>
                  <span>↗</span>
                </a>
              </div>
            </div>

            {/* Right Column: Live Interactive Architecture Simulator */}
            <div className="min-w-0 lg:col-span-6 space-y-6">
              {/* Telemetry Benchmarks Ribbon */}
              <div className="rounded-2xl border border-stone-800/80 bg-stone-950/80 p-5">
                <div className="pb-3 border-b border-stone-800/80 mb-3">
                  <span className="font-mono text-[10px] tracking-widest uppercase text-stone-400">
                    PROJECT DETAILS
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {activeProject.metrics.map((m) => (
                    <div key={m.label} className="p-2.5 rounded-xl bg-stone-900/60 border border-stone-800/60">
                      <span className="text-stone-500 font-mono text-[9px] uppercase block tracking-wider mb-1">
                        {m.label}
                      </span>
                      <span className="text-violet-300 font-mono text-xs sm:text-[13px] font-semibold block break-words">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {openedDemos.has("querymate") && (
                <div hidden={activeProject.id !== "querymate"}><QueryMateDemo /></div>
              )}

              <div hidden={activeProject.id !== "ev-charger"}>
                <EVTelemetryDemo active={activeProject.id === "ev-charger"} />
              </div>

              {openedDemos.has("finance-analyst") && (
                <div hidden={activeProject.id !== "finance-analyst"}><FinancialReasoningDemo /></div>
              )}

              {/* SIMULATOR 4 & 5: GovOne & Superstore Clean Blueprint Telemetry */}
              {(activeProject.id === "govone" || activeProject.id === "superstore-analytics") && (
                <div className="rounded-2xl border border-stone-800/90 bg-stone-950/95 p-6 space-y-4">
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
                          ? "Indexed document storage supports status retrieval and document verification."
                          : "Sales forecasting with Random Forest and Prophet, and a Power BI dashboard tracking margin loss."}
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
