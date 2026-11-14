"use client";

import React, { useSyncExternalStore } from "react";

// Singleton Audio Controller ensuring strictly ONE audio instance across all devices & viewports
class AudioController {
  private static instance: AudioController;
  private audio: HTMLAudioElement | null = null;
  private isPlaying: boolean = true; // SOUND ON BY DEFAULT
  private listeners: Set<() => void> = new Set();
  private fadeInterval: NodeJS.Timeout | null = null;
  private targetVolume: number = 0.08; // Low, comfortable ambient volume
  private unlockListenerAttached: boolean = false;
  private boundUnlock: (() => void) | null = null;

  private constructor() {
    if (typeof window !== "undefined") {
      this.initAudio();
      this.checkAndAutoStart();
    }
  }

  public static getInstance(): AudioController {
    if (!AudioController.instance) {
      AudioController.instance = new AudioController();
    }
    return AudioController.instance;
  }

  private initAudio() {
    if (this.audio) return;
    this.audio = new Audio("/audio/portfolio-ambient.mp3");
    this.audio.loop = true;
    this.audio.preload = "auto";
    this.audio.volume = 0;

    // Listen to native events in case system or external controls pause it
    this.audio.addEventListener("play", () => {
      this.isPlaying = true;
      this.notify();
    });

    this.audio.addEventListener("pause", () => {
      // Only set isPlaying = false if it was an intentional pause, not an autoplay rejection
      if (this.audio && this.audio.volume === 0) {
        this.isPlaying = false;
        this.notify();
      }
    });

    this.audio.addEventListener("ended", () => {
      this.isPlaying = false;
      this.notify();
    });
  }

  private checkAndAutoStart() {
    // Respect explicit session mute if user manually clicked Sound OFF
    try {
      const saved = sessionStorage.getItem("portfolio_sound_enabled");
      if (saved === "false") {
        this.isPlaying = false;
        return;
      }
    } catch {}

    // Sound is ON by default
    this.isPlaying = true;
    this.attemptAutoPlay();
  }

  private attemptAutoPlay() {
    this.initAudio();
    if (!this.audio) return;

    // First attempt direct playback
    this.playAndFadeIn().catch(() => {
      // Browser autoplay policy prevented immediate sound before user gesture.
      // Attach global interaction unlock listeners on first tap/click/scroll/touch!
      this.attachUnlockListener();
    });
  }

  private attachUnlockListener() {
    if (this.unlockListenerAttached || typeof window === "undefined") return;
    this.unlockListenerAttached = true;

    this.boundUnlock = () => {
      this.detachUnlockListener();
      // Unlock audio if user hasn't manually muted
      if (this.isPlaying && this.audio && this.audio.paused) {
        this.playAndFadeIn().catch(() => {});
      }
    };

    const events = ["pointerdown", "touchstart", "click", "keydown", "wheel", "scroll"];
    events.forEach((evt) => {
      window.addEventListener(evt, this.boundUnlock!, { once: true, capture: true, passive: true });
    });
  }

  private detachUnlockListener() {
    if (!this.unlockListenerAttached || !this.boundUnlock || typeof window === "undefined") return;
    const events = ["pointerdown", "touchstart", "click", "keydown", "wheel", "scroll"];
    events.forEach((evt) => {
      window.removeEventListener(evt, this.boundUnlock!, { capture: true });
    });
    this.unlockListenerAttached = false;
    this.boundUnlock = null;
  }

  public subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  public getSnapshot = () => {
    return this.isPlaying;
  };

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public async toggle() {
    this.initAudio();
    if (!this.audio) return;

    // Check if audio is ACTUALLY playing sound right now
    const isActivelyEmittingAudio = !this.audio.paused && this.isPlaying;

    if (isActivelyEmittingAudio) {
      // User wants to mute
      this.fadeOutAndPause();
    } else {
      // Audio was paused or blocked by autoplay -> Start playing immediately on this click!
      await this.playAndFadeIn();
    }
  }

  private async playAndFadeIn() {
    this.initAudio();
    if (!this.audio) return;
    if (this.fadeInterval) clearInterval(this.fadeInterval);

    try {
      this.audio.volume = 0;
      await this.audio.play();
      this.isPlaying = true;
      this.notify();

      try {
        sessionStorage.setItem("portfolio_sound_enabled", "true");
      } catch {}

      // Smooth 350ms acoustic volume ramp up to 0.08
      const steps = 14;
      const stepTime = 25; // 14 * 25ms = 350ms
      const volumeIncrement = this.targetVolume / steps;
      let currentStep = 0;

      this.fadeInterval = setInterval(() => {
        if (!this.audio) {
          if (this.fadeInterval) clearInterval(this.fadeInterval);
          return;
        }
        currentStep++;
        const nextVol = Math.min(this.targetVolume, currentStep * volumeIncrement);
        this.audio.volume = +nextVol.toFixed(3);

        if (currentStep >= steps) {
          if (this.fadeInterval) clearInterval(this.fadeInterval);
        }
      }, stepTime);
    } catch (err) {
      this.notify();
      throw err;
    }
  }

  private fadeOutAndPause() {
    this.detachUnlockListener();
    if (!this.audio) {
      this.isPlaying = false;
      this.notify();
      return;
    }
    if (this.fadeInterval) clearInterval(this.fadeInterval);

    try {
      sessionStorage.setItem("portfolio_sound_enabled", "false");
    } catch {}

    // Smooth 250ms volume ramp down before pausing
    const steps = 10;
    const stepTime = 25; // 250ms
    const volumeDecrement = (this.audio.volume || this.targetVolume) / steps;
    let currentStep = 0;

    this.fadeInterval = setInterval(() => {
      if (!this.audio) {
        if (this.fadeInterval) clearInterval(this.fadeInterval);
        return;
      }
      currentStep++;
      const nextVol = Math.max(0, this.audio.volume - volumeDecrement);
      this.audio.volume = +nextVol.toFixed(3);

      if (currentStep >= steps || nextVol <= 0.005) {
        if (this.fadeInterval) clearInterval(this.fadeInterval);
        this.audio.pause();
        this.audio.volume = 0;
        this.isPlaying = false;
        this.notify();
      }
    }, stepTime);
  }
}

interface SoundToggleProps {
  isCompact?: boolean;
  className?: string;
}

const emptySubscribe = () => () => {};

export default function SoundToggle({ isCompact = false, className = "" }: SoundToggleProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const controller = isClient ? AudioController.getInstance() : null;

  const isPlaying = useSyncExternalStore(
    controller ? controller.subscribe : emptySubscribe,
    controller ? controller.getSnapshot : () => true, // default ON
    () => true // SSR default ON
  );

  const handleToggle = () => {
    if (controller) {
      controller.toggle();
    }
  };

  if (!isClient) {
    // Elegant SSR placeholder defaulting to SOUND ON
    return (
      <div
        className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-violet-500/50 bg-violet-950/40 text-violet-200 font-mono text-[11px] uppercase tracking-wider opacity-90 ${className}`}
      >
        <div className="flex items-center gap-[2.5px] h-3.5" aria-hidden="true">
          <span className="w-[2px] h-2 rounded-full bg-violet-400" />
          <span className="w-[2px] h-3 rounded-full bg-violet-400" />
          <span className="w-[2px] h-1.5 rounded-full bg-violet-400" />
        </div>
        {!isCompact && <span className="text-violet-300">SOUND ON</span>}
      </div>
    );
  }

  // Compact Mode (for Mobile Header Bar next to Hamburger)
  if (isCompact) {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-label={isPlaying ? "Mute ambient audio" : "Play ambient audio"}
        aria-pressed={isPlaying}
        title={isPlaying ? "Mute ambient background music" : "Play ambient background music"}
        className={`p-2 rounded-full border transition-all duration-300 flex items-center justify-center focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none ${
          isPlaying
            ? "border-violet-500/50 bg-violet-950/40 text-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.3)]"
            : "border-stone-800 bg-stone-900/60 text-stone-400 hover:text-stone-200 hover:border-stone-700"
        } ${className}`}
      >
        {isPlaying ? (
          // Animated Equalizer Bars
          <div className="flex items-center gap-[2px] h-3.5 px-0.5" aria-hidden="true">
            <span className="w-[2px] rounded-full bg-violet-400 animate-sound-bar-1" />
            <span className="w-[2px] rounded-full bg-violet-400 animate-sound-bar-2" />
            <span className="w-[2px] rounded-full bg-violet-400 animate-sound-bar-3" />
          </div>
        ) : (
          // Subtle Muted Speaker Icon
          <svg
            className="w-3.5 h-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        )}
      </button>
    );
  }

  // Standard Pill Mode (Desktop Header & Mobile Drawer)
  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isPlaying ? "Mute ambient background music" : "Play ambient background music"}
      aria-pressed={isPlaying}
      title={isPlaying ? "Mute ambient background music" : "Play ambient background music"}
      className={`group relative inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border transition-all duration-300 font-mono text-[11px] tracking-wider uppercase font-medium focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none ${
        isPlaying
          ? "border-violet-500/50 bg-violet-950/40 text-violet-200 shadow-[0_0_15px_rgba(139,92,246,0.25)]"
          : "border-stone-800/90 bg-stone-950/50 text-stone-400 hover:text-stone-200 hover:border-stone-700"
      } ${className}`}
    >
      {isPlaying ? (
        <>
          {/* Animated Equalizer Waves */}
          <div className="flex items-center gap-[2.5px] h-3.5" aria-hidden="true">
            <span className="w-[2px] rounded-full bg-violet-400 animate-sound-bar-1" />
            <span className="w-[2px] rounded-full bg-violet-400 animate-sound-bar-2" />
            <span className="w-[2px] rounded-full bg-violet-400 animate-sound-bar-3" />
          </div>
          <span className="text-violet-300">SOUND ON</span>
        </>
      ) : (
        <>
          {/* Muted Speaker Icon */}
          <svg
            className="w-3.5 h-3.5 text-stone-500 group-hover:text-stone-300 transition-colors"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </svg>
          <span className="text-stone-400 group-hover:text-stone-300 transition-colors">
            SOUND OFF
          </span>
        </>
      )}
    </button>
  );
}
