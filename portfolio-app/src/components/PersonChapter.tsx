"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  EXPERIENCES,
  SKILL_CATEGORIES,
  PROFILE,
  EDUCATION,
  CERTIFICATIONS,
} from "@/data/portfolioData";

export default function PersonChapter() {
  const [activeCategory, setActiveCategory] = useState<string>(SKILL_CATEGORIES[0].category);

  return (
    <section
      id="person"
      className="scenic-chapter relative z-20 min-h-screen bg-[#09090b] text-[#f4f4f6] px-6 sm:px-10 lg:px-16 py-32 overflow-hidden"
    >
      {/* CONTINUOUS ENVIRONMENTAL BACKGROUND: Chapter 06 Contemplative Valley & Silver Mist */}
      <div className="scenic-background absolute inset-0 pointer-events-none z-0" aria-hidden="true">
        <Image
          src="/images/person-bg.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-45 scenic-parallax"
        />
      </div>

      <div className="max-w-7xl mx-auto space-y-24 relative z-10">
        {/* Part 1: Human Manifesto & Candid Identity */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <span className="w-8 h-[1px] bg-violet-400" />
            <span className="font-mono text-xs sm:text-[13px] tracking-[0.25em] uppercase text-violet-300 font-medium">
              06 / 07 — THE PERSON
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left: Large Editorial Statement */}
            <div className="lg:col-span-7 space-y-6">
              <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#FAF8F5] font-light leading-[1.08] tracking-tight">
                Curiosity over dogma. <br />
                <span className="italic font-normal text-violet-300">
                  Running software over slides.
                </span>
              </h2>

              <div className="space-y-4 text-stone-300 text-sm sm:text-base font-light leading-relaxed max-w-2xl">
                <p>
                  {PROFILE.bio}
                </p>
                <p>
                  I like following a problem all the way through, from the first sketch to a working system. That can mean tracing a slow query, testing an AI response, or spending one more evening on the spacing.
                </p>
              </div>

              {/* Core Builder Tenets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                {[
                  {
                    num: "01",
                    title: "First-Principles Thinking",
                    desc: "Understand what the data actually represents before choosing a framework.",
                  },
                  {
                    num: "02",
                    title: "Pragmatic Simplicity",
                    desc: "Never introduce architectural complexity when a clean, fast query does the job.",
                  },
                  {
                    num: "03",
                    title: "Deep Craft & Speed",
                    desc: "Build focused iterations without cutting type safety or edge-case testing.",
                  },
                  {
                    num: "04",
                    title: "End-to-End Ownership",
                    desc: "From initial napkin math to containerized deployment and observability.",
                  },
                ].map((tenet) => (
                  <div
                    key={tenet.num}
                    className="p-4 rounded-2xl border border-stone-800/80 bg-stone-950/40 space-y-1"
                  >
                    <span className="font-mono text-xs text-violet-400 font-bold block">
                      {tenet.num} {"//"}
                    </span>
                    <span className="text-stone-200 font-medium text-xs sm:text-sm block">
                      {tenet.title}
                    </span>
                    <span className="text-stone-400 text-xs font-light block leading-relaxed">
                      {tenet.desc}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Personal Detail Card */}
            <div className="lg:col-span-5 p-8 rounded-3xl border border-stone-800/80 bg-stone-950/60 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-violet-950/60 border border-violet-500/40 flex items-center justify-center font-mono text-lg font-bold text-violet-300">
                  {PROFILE.monogram}
                </div>
                <div>
                  <h3 className="font-serif text-2xl text-stone-100 font-light">
                    {PROFILE.name}
                  </h3>
                  <span className="font-mono text-xs text-violet-400 uppercase tracking-widest block">
                    {PROFILE.degree}
                  </span>
                </div>
              </div>

              <div className="space-y-3 font-mono text-xs text-stone-300 pt-4 border-t border-stone-800">
                <div className="flex justify-between py-1 border-b border-stone-900">
                  <span className="text-stone-500 uppercase tracking-wider">EDUCATION:</span>
                  <span className="text-stone-200 text-right">BBD University · B.Tech CSE (AI)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-900">
                  <span className="text-stone-500 uppercase tracking-wider">TIMELINE:</span>
                  <span className="text-stone-200">Sep 2022 – Jun 2026</span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-900">
                  <span className="text-stone-500 uppercase tracking-wider">FOCUS:</span>
                  <span className="text-stone-200">Data, ML, RAG &amp; Applied AI</span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-900">
                  <span className="text-stone-500 uppercase tracking-wider">LOCATION:</span>
                  <span className="text-stone-200">Lucknow, India · Open Globally</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-500 uppercase tracking-wider">STATUS:</span>
                  <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Immediate Availability
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full border border-violet-500/30 bg-violet-600/20 hover:bg-violet-600/30 text-white font-mono text-xs uppercase tracking-widest transition-colors duration-300"
                >
                  <span>Download Complete Resume</span>
                  <span>↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Professional Experience Timeline */}
        <div className="pt-8 border-t border-stone-800/80">
          <div className="flex items-center gap-3 mb-10">
            <span className="w-8 h-[1px] bg-violet-400" />
            <span className="font-mono text-xs tracking-widest uppercase text-violet-300 font-medium">
              {"// VERIFIED INDUSTRY EXPERIENCE"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {EXPERIENCES.map((exp) => (
              <div
                key={exp.company}
                className="p-8 rounded-3xl border border-stone-800/80 bg-stone-950/40 hover:border-violet-500/40 transition-colors duration-300 space-y-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-violet-400 block mb-1">
                      {exp.period}
                    </span>
                    <h3 className="font-serif text-2xl text-stone-100 font-light">
                      {exp.role}
                    </h3>
                    <span className="font-mono text-xs text-stone-400 font-medium block mt-0.5">
                      {exp.company}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full border border-stone-800 bg-stone-900 font-mono text-[10px] text-stone-400">
                    VERIFIED
                  </span>
                </div>

                <p className="text-stone-300 text-xs sm:text-[13px] font-light leading-relaxed">
                  {exp.description}
                </p>

                <div className="pt-2 border-t border-stone-800/60">
                  <span className="font-mono text-[10px] tracking-widest uppercase text-stone-500 block mb-2">
                    KEY FOCUS &amp; TOOLS:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {exp.focus.map((f) => (
                      <span
                        key={f}
                        className="font-mono text-[10px] px-2.5 py-1 rounded bg-stone-900 border border-stone-800 text-stone-300"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Part 3: Academic Foundation & Certifications */}
        <div className="pt-8 border-t border-stone-800/80">
          <div className="flex items-center gap-3 mb-10">
            <span className="w-8 h-[1px] bg-violet-400" />
            <span className="font-mono text-xs tracking-widest uppercase text-violet-300 font-medium">
              {"// ACADEMIC FOUNDATION & CERTIFICATIONS"}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Education Block */}
            <div className="lg:col-span-5 p-8 rounded-3xl border border-stone-800/80 bg-stone-950/40 hover:border-violet-500/40 transition-colors duration-300 space-y-4">
              <span className="font-mono text-[10px] uppercase tracking-widest text-violet-400 block">
                {EDUCATION.period}
              </span>
              <div>
                <h3 className="font-serif text-2xl text-stone-100 font-light">
                  {EDUCATION.degree}
                </h3>
                <span className="font-mono text-xs text-violet-300 font-medium block mt-0.5">
                  Specialization: {EDUCATION.specialization}
                </span>
                <span className="font-mono text-xs text-stone-400 block mt-1">
                  {EDUCATION.institution} · {EDUCATION.location}
                </span>
              </div>
              <p className="text-stone-300 text-xs sm:text-[13px] font-light leading-relaxed pt-2 border-t border-stone-800/60">
                Four-year engineering program focused on foundational computer science, machine learning models, database architecture, algorithms, and practical software design.
              </p>
            </div>

            {/* Certifications Block */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {CERTIFICATIONS.map((cert) => (
                <div
                  key={cert.title}
                  className="p-6 rounded-2xl border border-stone-800/80 bg-stone-950/50 hover:border-violet-500/40 hover:bg-stone-900/40 transition-colors duration-300 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded bg-violet-950/60 border border-violet-500/30 text-violet-300">
                        {cert.badge || "VERIFIED"}
                      </span>
                      <span className="font-mono text-[10px] text-stone-500">
                        {cert.year}
                      </span>
                    </div>
                    <h4 className="font-serif text-base text-stone-100 font-normal leading-snug">
                      {cert.title}
                    </h4>
                  </div>
                  <p className="font-mono text-[11px] text-stone-400 leading-relaxed border-t border-stone-800/60 pt-3">
                    {cert.issuer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Part 4: Conceptual Skills Matrix */}
        <div className="pt-8 border-t border-stone-800/80">
          <div className="flex items-center gap-3 mb-8">
            <span className="w-8 h-[1px] bg-violet-400" />
            <span className="font-mono text-xs tracking-widest uppercase text-violet-300 font-medium">
              {"// TECHNICAL PROFICIENCY DOMAINS"}
            </span>
          </div>

          <div className="space-y-6">
            {/* Category Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {SKILL_CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat.category;
                return (
                  <button
                    key={cat.category}
                    onClick={() => setActiveCategory(cat.category)}
                    className={`shrink-0 px-4 py-2 rounded-xl font-mono text-xs tracking-wider transition-colors border ${
                      isSelected
                        ? "bg-violet-950/60 border-violet-500/60 text-white"
                        : "bg-stone-950/40 border-stone-800 text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    {cat.category}
                  </button>
                );
              })}
            </div>

            {/* Selected Category Deep Dive */}
            {SKILL_CATEGORIES.map((cat) => {
              if (cat.category !== activeCategory) return null;
              return (
                <div
                  key={cat.category}
                  className="p-8 rounded-3xl border border-stone-800 bg-stone-950/60 space-y-6 animate-in fade-in duration-300"
                >
                  <div>
                    <h4 className="font-serif text-2xl text-stone-100 font-light mb-1">
                      {cat.category}
                    </h4>
                    <p className="text-stone-400 text-xs sm:text-sm font-light">
                      {cat.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
                    {cat.skills.map((s) => (
                      <div
                        key={s}
                        className="p-3.5 rounded-xl border border-stone-800/80 bg-stone-900/50 hover:border-violet-500/40 hover:bg-stone-900 text-center transition-colors group"
                      >
                        <span className="font-mono text-xs text-stone-200 group-hover:text-white font-medium block truncate">
                          {s}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
