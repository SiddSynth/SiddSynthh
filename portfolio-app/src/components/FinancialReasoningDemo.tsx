"use client";

import { useEffect, useRef, useState } from "react";

export default function FinancialReasoningDemo() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const [ragStep, setRagStep] = useState(2);
  const [isRagEvaluating, setIsRagEvaluating] = useState(false);

  const triggerRagEvaluation = () => {
    setIsRagEvaluating(true);
    setRagStep(0);
    timers.current = [
      setTimeout(() => setRagStep(1), 500),
      setTimeout(() => setRagStep(2), 1100),
      setTimeout(() => setIsRagEvaluating(false), 1400),
    ];
  };

  return (
    <div className="rounded-2xl border border-violet-500/40 bg-stone-950/95 p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-stone-800">
        <span className="font-mono text-xs text-stone-300 font-semibold">
          SIMULATED FINANCIAL REASONING
        </span>
        <button
          onClick={triggerRagEvaluation}
          disabled={isRagEvaluating}
          className="font-mono text-[11px] px-3 py-1 rounded-lg border border-violet-500/40 bg-violet-950/60 text-violet-200 hover:bg-violet-900/70 transition-colors"
        >
          {isRagEvaluating ? "Synthesizing..." : "Run Agent Step ↺"}
        </button>
      </div>

      {/* Reasoning Pipeline Stages */}
      <div className="space-y-3 font-mono text-xs">
        <div
          className={`p-3 rounded-xl border transition-colors ${
            ragStep >= 0
              ? "border-violet-500/60 bg-violet-950/30 text-violet-200"
              : "border-stone-800/80 bg-stone-900/40 text-stone-500"
          }`}
        >
          <div className="flex flex-wrap justify-between gap-1 items-center mb-1">
            <span className="font-bold">AGENT 01: Hybrid Semantic Retrieval</span>
            <span>{ragStep >= 0 ? "✓ 28 Chunks Filtered" : "Pending"}</span>
          </div>
          <p className="text-[11px] text-stone-400">
            ChromaDB vector search + BM25 keyword matching across 1,308 document chunks.
          </p>
        </div>

        <div
          className={`p-3 rounded-xl border transition-colors ${
            ragStep >= 1
              ? "border-violet-500/60 bg-violet-950/30 text-violet-200"
              : "border-stone-800/80 bg-stone-900/40 text-stone-500"
          }`}
        >
          <div className="flex flex-wrap justify-between gap-1 items-center mb-1">
            <span className="font-bold">AGENT 02: Math &amp; Ratio Verifier</span>
            <span>{ragStep >= 1 ? "✓ Precision Verified" : "Pending"}</span>
          </div>
          <p className="text-[11px] text-stone-400">
            Python deterministic sandbox calculates EBITDA margin (32.4%) without LLM hallucinations.
          </p>
        </div>

        <div
          className={`p-3 rounded-xl border transition-colors ${
            ragStep >= 2
              ? "border-emerald-500/60 bg-emerald-950/30 text-emerald-200"
              : "border-stone-800/80 bg-stone-900/40 text-stone-500"
          }`}
        >
          <div className="flex flex-wrap justify-between gap-1 items-center mb-1">
            <span className="font-bold">AGENT 03: Executive Synthesis</span>
            <span>{ragStep >= 2 ? "✓ Citation Linked" : "Pending"}</span>
          </div>
          <p className="text-[11px] text-stone-300">
            Synthesizes answer with exact filing footnotes and provenance tracing.
          </p>
        </div>
      </div>
    </div>
  );
}
