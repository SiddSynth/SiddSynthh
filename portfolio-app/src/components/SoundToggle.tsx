"use client";

import { useSyncExternalStore } from "react";

let audio: HTMLAudioElement | undefined;
let wantsPlayback = false;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const isPlaying = () => Boolean(audio && !audio.paused);
const initiallyStopped = () => false;

async function toggleSound() {
  if (!audio) {
    audio = new Audio();
    audio.loop = true;
    audio.volume = 0.08;
    audio.preload = "none";
    audio.src = "/audio/portfolio-ambient.mp3";
    audio.addEventListener("playing", notify);
    audio.addEventListener("pause", () => {
      if (audio?.paused) wantsPlayback = false;
      notify();
    });
    audio.addEventListener("ended", notify);
  }
  wantsPlayback = !wantsPlayback;
  if (!wantsPlayback) {
    audio.pause();
    notify();
    return;
  }
  try {
    await audio.play();
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return;
    wantsPlayback = false;
  }
  notify();
}

export default function SoundToggle({ isCompact = false }: { isCompact?: boolean }) {
  const playing = useSyncExternalStore(subscribe, isPlaying, initiallyStopped);

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-label={playing ? "Mute ambient audio" : "Play ambient audio"}
      aria-pressed={playing}
      className={`inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-full border px-3 font-mono text-[11px] tracking-wider uppercase transition-colors duration-200 ${playing ? "border-violet-500/50 bg-violet-950/40 text-violet-300" : "border-stone-800 bg-stone-950/50 text-stone-300 hover:border-violet-500/50 hover:text-white"}`}
    >
      {playing ? (
        <span className="flex h-3.5 items-center gap-0.5" aria-hidden="true">
          <span className="h-3.5 w-0.5 rounded-full bg-current animate-sound-bar-1" />
          <span className="h-3.5 w-0.5 rounded-full bg-current animate-sound-bar-2" />
          <span className="h-3.5 w-0.5 rounded-full bg-current animate-sound-bar-3" />
        </span>
      ) : (
        <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5 6 9H2v6h4l5 4V5Zm5 4 6 6m0-6-6 6" />
        </svg>
      )}
      {!isCompact && (playing ? "Sound on" : "Sound off")}
    </button>
  );
}
