"use client";

import { useEffect, useRef, useState } from "react";

export default function EVTelemetryDemo({ active }: { active: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  const [chargerState, setChargerState] = useState<"CHARGING" | "FAULT">("CHARGING");
  const [chargingPower, setChargingPower] = useState(142.5);
  const [energyDelivered, setEnergyDelivered] = useState(48.2);
  const [ticketStatus, setTicketStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!active || chargerState !== "CHARGING" || !panel.current) return;
    let visible = false;
    let interval: ReturnType<typeof setInterval> | undefined;

    const sync = () => {
      if (visible && !document.hidden) {
        interval ??= setInterval(() => {
          setChargingPower((prev) => +(140 + ((prev * 13) % 4.5)).toFixed(1));
          setEnergyDelivered((prev) => +(prev + 0.05).toFixed(2));
        }, 1000);
      } else {
        clearInterval(interval);
        interval = undefined;
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(panel.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      clearInterval(interval);
    };
  }, [active, chargerState]);

  const handleSimulateFault = () => {
    setChargerState("FAULT");
    setChargingPower(0);
    setTicketStatus("AUTO-TICKET #TK-8942 DISPATCHED TO FIELD OPS");
  };

  const handleResetCharger = () => {
    setChargerState("CHARGING");
    setChargingPower(142.5);
    setTicketStatus(null);
  };

  return (
    <div ref={panel} className="rounded-2xl border border-violet-500/40 bg-stone-950/95 overflow-hidden">
      {/* Station Protocol Header */}
      <div className="px-4 py-3 bg-stone-900/80 border-b border-stone-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="font-mono text-[11px] text-stone-300 font-semibold">
            SIMULATED EV STATION
          </span>
        </div>
        <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-emerald-500/40 bg-emerald-950/40 text-emerald-300">
          OCPP 2.0.1 CONNECTED
        </span>
      </div>

      {/* Live Meter Gauges */}
      <div className="p-3 sm:p-5 grid grid-cols-2 gap-2 sm:gap-4 border-b border-stone-800/80 bg-stone-950">
        <div className="p-2 sm:p-4 rounded-xl bg-stone-900/70 border border-stone-800">
          <span className="font-mono text-[10px] text-stone-500 uppercase tracking-widest block mb-1">
            ACTIVE DISPATCH RATE
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-mono tabular-nums text-lg sm:text-2xl font-bold text-violet-300">
              {chargingPower}
            </span>
            <span className="font-mono text-xs text-stone-400">kW</span>
          </div>
        </div>

        <div className="p-2 sm:p-4 rounded-xl bg-stone-900/70 border border-stone-800">
          <span className="font-mono text-[10px] text-stone-500 uppercase tracking-widest block mb-1">
            ENERGY DELIVERED
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-mono tabular-nums text-lg sm:text-2xl font-bold text-stone-200">
              {energyDelivered}
            </span>
            <span className="font-mono text-xs text-stone-400">kWh</span>
          </div>
        </div>
      </div>

      {/* Fault Alert Banner if Active */}
      {ticketStatus && (
        <div role="status" className="px-4 py-3 bg-rose-950/60 border-b border-rose-500/40 flex items-center gap-2 font-mono text-[11px] text-rose-300">
          <span className="w-2 h-2 rounded-full bg-rose-400" />
          <span>{ticketStatus}</span>
        </div>
      )}

      {/* Interactive Control Bus */}
      <div className="p-4 bg-stone-950 space-y-3">
        <span className="font-mono text-[10px] uppercase text-stone-500 tracking-wider block">
          {"// OPERATOR INTERACTION BUS:"}
        </span>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={chargerState === "CHARGING" ? handleSimulateFault : handleResetCharger}
            className={`px-4 py-2 rounded-xl border font-mono text-xs transition-colors ${chargerState === "CHARGING" ? "border-rose-500/50 bg-rose-950/40 hover:bg-rose-900/60 text-rose-200" : "border-emerald-500/50 bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-200"}`}
          >
            {chargerState === "CHARGING" ? "Simulate Hardware Fault ⚡" : "Clear Error & Resume Charge ↺"}
          </button>
          <span className="font-mono text-[11px] text-stone-500 flex items-center">
            Heartbeat interval: 1,000ms
          </span>
        </div>
      </div>
    </div>
  );
}
