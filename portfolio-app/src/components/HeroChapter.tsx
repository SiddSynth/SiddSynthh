"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { PROFILE } from "@/data/portfolioData";

const cinematicViewport = "(min-width: 64rem) and (min-height: 40rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";
const frameRate = 24;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

export default function HeroChapter() {
  const journeyRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const discoveryRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const landscapeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const journey = journeyRef.current!;
    const scene = sceneRef.current!;
    const intro = introRef.current!;
    const discovery = discoveryRef.current!;
    const video = videoRef.current!;
    const landscape = landscapeRef.current!;
    const media = window.matchMedia(cinematicViewport);
    let stop = () => {};

    const configure = () => {
      stop();
      if (!media.matches) return;

      let travel = 1;
      let journeyEnd = 1;
      let progress = -1;
      let targetFrame = 0;
      let requestedFrame = 0;
      let frame = 0;
      let lastSeek = -Infinity;
      let seekTimer: ReturnType<typeof setTimeout> | undefined;

      const seek = () => {
        if (document.hidden || window.scrollY >= journeyEnd || !Number.isFinite(video.duration)) return;
        targetFrame = Math.round(clamp((progress - 0.035) / 0.72) * (Math.ceil(video.duration * frameRate) - 1));
        if (video.seeking) return;
        const target = targetFrame;
        if (target === requestedFrame) return;

        const remaining = 1000 / 30 - (performance.now() - lastSeek);
        if (remaining > 0) {
          seekTimer ??= setTimeout(() => {
            seekTimer = undefined;
            seek();
          }, remaining);
          return;
        }

        clearTimeout(seekTimer);
        seekTimer = undefined;
        lastSeek = performance.now();
        requestedFrame = target;
        // Seek just inside the frame to avoid timestamp rounding at its boundary.
        video.currentTime = (target + 0.05) / frameRate;
      };

      const presentFrame = () => {
        const settledFrame = requestedFrame;
        seek();
        if (Math.abs(settledFrame - targetFrame) <= 4) video.dataset.ready = "";
      };

      const hideFilm = () => delete video.dataset.ready;
      const draw = () => {
        frame = 0;
        const next = clamp(window.scrollY / travel);
        if (progress === next) {
          seek();
          return;
        }
        progress = next;
        const mix = clamp((progress - 0.36) / 0.22);
        const eased = mix * mix * (3 - 2 * mix);
        intro.style.opacity = String(1 - eased);
        intro.style.transform = `translateY(${-16 * eased}px)`;
        intro.inert = mix >= 0.5;
        discovery.inert = mix < 0.5;
        discovery.style.opacity = String(eased);
        discovery.style.transform = `translateY(${16 * (1 - eased)}px)`;
        landscape.style.opacity = String(eased);

        if (progress > 0.015 && window.scrollY < journeyEnd && !video.hasAttribute("src")) {
          video.src = "/videos/hero-transition.mp4";
        }
        seek();
      };

      const queue = () => {
        if (!frame && !document.hidden && (progress < 1 || window.scrollY < travel || (window.scrollY < journeyEnd && video.currentTime === 0))) {
          frame = requestAnimationFrame(draw);
        }
      };
      const resize = () => {
        journeyEnd = journey.offsetHeight;
        travel = Math.max(1, journeyEnd - scene.offsetHeight);
        cancelAnimationFrame(frame);
        draw();
      };

      const observer = new ResizeObserver(resize);
      observer.observe(journey);
      observer.observe(scene);
      window.addEventListener("scroll", queue, { passive: true });
      document.addEventListener("visibilitychange", queue);
      video.addEventListener("loadedmetadata", seek);
      video.addEventListener("loadeddata", presentFrame);
      video.addEventListener("seeked", presentFrame);
      video.addEventListener("error", hideFilm);
      resize();

      stop = () => {
        observer.disconnect();
        window.removeEventListener("scroll", queue);
        document.removeEventListener("visibilitychange", queue);
        video.removeEventListener("loadedmetadata", seek);
        video.removeEventListener("loadeddata", presentFrame);
        video.removeEventListener("seeked", presentFrame);
        video.removeEventListener("error", hideFilm);
        cancelAnimationFrame(frame);
        clearTimeout(seekTimer);
        if (video.hasAttribute("src")) {
          video.removeAttribute("src");
          video.load();
        }
        delete video.dataset.ready;
        intro.inert = discovery.inert = false;
        for (const element of [intro, discovery, landscape]) element.removeAttribute("style");
      };
    };

    configure();
    media.addEventListener("change", configure);
    return () => {
      stop();
      media.removeEventListener("change", configure);
    };
  }, []);

  return (
    <section ref={journeyRef} id="hero" className="hero-journey">
      <div ref={sceneRef} className="hero-scene">
        <div className="hero-portal" aria-hidden="true">
          <Image src="/images/hero-poster.webp" alt="" fill sizes="(max-aspect-ratio: 16/9) 178svh, 100vw" preload className="object-cover object-[58%_center] lg:object-center" />
        </div>
        <div ref={landscapeRef} className="hero-landscape" aria-hidden="true">
          <Image src="/images/mountain-final.webp" alt="" fill sizes="(max-aspect-ratio: 16/9) 135svh, 100vw" className="object-cover" />
        </div>
        <video ref={videoRef} muted playsInline preload="auto" disablePictureInPicture disableRemotePlayback aria-hidden="true" className="hero-film" />
        <div ref={introRef} className="hero-panel hero-intro">
          <div className="hero-type">
            <p className="hero-chapter-label">01 / 07 — The Infinite Horizon</p>
            <h1 className="hero-title">Turning ideas <br /><em>into intelligent</em><br /> experiences.</h1>
            <p className="hero-lede">{PROFILE.subheadline}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#work" className="hero-action bg-[#faf8f5] text-[#18141f] hover:bg-violet-200">Explore My Work <span aria-hidden="true">↓</span></a>
              <a href={PROFILE.resumeUrl} className="hero-action border border-white/35 bg-[#15101c]/75 text-white hover:bg-violet-950">View Resume <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </div>
        <div ref={discoveryRef} className="hero-panel hero-discovery">
          <div className="hero-type">
            <p className="hero-chapter-label">02 / 07 — The Discovery</p>
            <h2 id="discovery-title" className="hero-title">Hi, I&apos;m <em>{PROFILE.shortName}.</em></h2>
            <p className="hero-lede">I’m a computer science graduate who builds with data, AI, and software. I like a good question, a stubborn problem, and a prototype that makes someone smile.</p>
            <p className="text-sm font-medium tracking-wide text-violet-200">Curious · Creative · Relentless · Witty</p>
          </div>
        </div>
      </div>
      <div id="discovery" className="hero-discovery-anchor" tabIndex={-1} role="region" aria-labelledby="discovery-title" />
    </section>
  );
}
