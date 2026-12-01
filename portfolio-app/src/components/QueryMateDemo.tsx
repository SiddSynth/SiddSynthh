"use client";

import { useEffect, useRef, useState } from "react";

export default function QueryMateDemo() {
  const [queryPromptIndex, setQueryPromptIndex] = useState(0);
  const [isQueryExecuting, setIsQueryExecuting] = useState(false);
  const [queryExecutionTime, setQueryExecutionTime] = useState(18.4);

  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(reset.current), []);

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
    clearTimeout(reset.current);
    reset.current = setTimeout(() => {
      setIsQueryExecuting(false);
    }, 380);
  };

  return (
    <div className="rounded-2xl border border-violet-500/40 bg-stone-950/95 overflow-hidden">
      {/* Terminal Header */}
      <div className="px-4 py-3 bg-stone-900/80 border-b border-stone-800 flex flex-wrap gap-2 items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          <span className="font-mono text-[11px] text-stone-400 ml-2">
            querymate-duckdb-sandbox.sql
          </span>
        </div>
        <span className="font-mono text-[10px] text-violet-400 uppercase tracking-wider">
          SIMULATED QUERY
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
              className={`font-mono text-[11px] px-3 py-1.5 rounded-lg border transition-colors ${
                queryPromptIndex === idx
                  ? "bg-violet-950/80 border-violet-400 text-violet-200"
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
            {isQueryExecuting ? "Running example…" : "Example complete"}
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
                className="h-full origin-left rounded-full bg-violet-500 transition-transform duration-300"
                style={{ transform: `scaleX(${res.bar / 100})` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
