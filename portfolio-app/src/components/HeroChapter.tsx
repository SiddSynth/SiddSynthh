"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "@/data/portfolioData";
import { createHeroFrameSequence, lastHeroFrame } from "./heroFrameSequence";

const cinematicMotion = "(prefers-reduced-motion: no-preference)";
const scrubSeconds = 0.32;
const frameAt = (progress: number) => Math.round(progress * lastHeroFrame);
const introEase = gsap.parseEase("power2.inOut");
const discoveryEase = gsap.parseEase("power2.out");

export default function HeroChapter() {
  const journeyRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const discoveryRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const journey = journeyRef.current!;
    const scene = sceneRef.current!;
    const intro = introRef.current!;
    const discovery = discoveryRef.current!;
    const canvas = canvasRef.current!;
    const motion = window.matchMedia(cinematicMotion);
    gsap.registerPlugin(ScrollTrigger);
    let stop = () => {};

    const configure = () => {
      stop();
      delete journey.dataset.heroFallback;
      if (!motion.matches) return;

      let scrubbing = false;
      let leadFrame = 0;
      let direction = 1;
      let intersects = false;
      let introAmount = -1;
      let discoveryAmount = -1;

      const setScrubbing = (active: boolean) => {
        if (scrubbing === active) return;
        scrubbing = active;
        journey.toggleAttribute("data-scrubbing", active);
        journey.dispatchEvent(new Event("hero-scrub-change"));
      };

      // The master timeline asks for a frame. The text follows that frame
      // once it is painted, even when the network is behind the scroll position.
      const applyChoreography = (frame: number) => {
        const progress = frame / lastHeroFrame;
        const introFade = introEase(gsap.utils.clamp(0, 1, (progress - 0.15) / 0.20));
        const discoveryFade = discoveryEase(gsap.utils.clamp(0, 1, (progress - 0.65) / 0.20));
        if (introFade !== introAmount) {
          introAmount = introFade;
          intro.style.opacity = String(1 - introFade);
          intro.style.transform = `translateY(${-16 * introFade}px)`;
          intro.inert = introFade >= 0.5;
        }
        if (discoveryFade !== discoveryAmount) {
          discoveryAmount = discoveryFade;
          discovery.style.visibility = discoveryFade ? "visible" : "hidden";
          discovery.style.opacity = String(discoveryFade);
          discovery.style.transform = `translateY(${16 * (1 - discoveryFade)}px)`;
          discovery.inert = discoveryFade < 0.5;
        }
      };

      const showFallback = () => {
        const wasInHero = intersects && window.scrollY > 0;
        const showDiscovery = leadFrame >= lastHeroFrame * 0.65;
        stop();
        journey.dataset.heroFallback = "";
        if (wasInHero && showDiscovery) document.getElementById("discovery")?.scrollIntoView();
      };

      const compact = window.matchMedia("(pointer: coarse), (max-width: 60rem)").matches;
      const sequence = createHeroFrameSequence(canvas, compact, applyChoreography, showFallback);
      if (!sequence) {
        showFallback();
        return;
      }

      const playhead = { frame: 0 };
      const updateFrame = () => sequence.request(Math.round(playhead.frame), leadFrame, direction);

      applyChoreography(0);
      const context = gsap.context(() => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: journey,
            pin: scene,
            pinSpacing: false,
            start: "top top",
            end: () => `+=${Math.max(1, journey.offsetHeight - scene.offsetHeight)}`,
            scrub: scrubSeconds,
            onUpdate(trigger) {
              const nextFrame = frameAt(trigger.progress);
              if (nextFrame !== leadFrame) setScrubbing(nextFrame > 0 && nextFrame < lastHeroFrame);
              leadFrame = nextFrame;
              direction = trigger.direction;
              updateFrame();
            },
            onScrubComplete: () => setScrubbing(false),
            onToggle(trigger) {
              if (!trigger.isActive) setScrubbing(false);
            },
          },
        });
        timeline.fromTo(playhead, { frame: 0 }, {
          frame: lastHeroFrame,
          duration: 1,
          ease: "none",
          onUpdate: updateFrame,
        });
      }, journey);

      let journeyWidth = journey.clientWidth;
      let journeyHeight = journey.clientHeight;
      const sizeObserver = new ResizeObserver(entries => {
        const changedJourney = entries.some(({ target }) => target === journey) &&
          (journeyWidth !== journey.clientWidth || journeyHeight !== journey.clientHeight);
        if (changedJourney) {
          journeyWidth = journey.clientWidth;
          journeyHeight = journey.clientHeight;
          // A pinned scene keeps its measured dimensions until ScrollTrigger refreshes.
          ScrollTrigger.refresh();
        }
        sequence.resize(scene.clientWidth, scene.clientHeight);
      });
      sequence.resize(scene.clientWidth, scene.clientHeight);
      sizeObserver.observe(journey);
      sizeObserver.observe(scene);

      const syncVisibility = () => {
        const active = intersects && !document.hidden;
        sequence.setActive(active);
        if (!active) setScrubbing(false);
      };
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        intersects = entry.isIntersecting;
        syncVisibility();
      }, { rootMargin: "150px 0px" });
      visibilityObserver.observe(journey);
      document.addEventListener("visibilitychange", syncVisibility);

      stop = () => {
        visibilityObserver.disconnect();
        sizeObserver.disconnect();
        document.removeEventListener("visibilitychange", syncVisibility);
        sequence.dispose();
        context.revert();
        setScrubbing(false);
        intro.inert = discovery.inert = false;
        intro.removeAttribute("style");
        discovery.removeAttribute("style");
        stop = () => {};
      };
    };

    configure();
    motion.addEventListener("change", configure);
    return () => {
      stop();
      motion.removeEventListener("change", configure);
    };
  }, []);

  return (
    <section ref={journeyRef} id="hero" className="hero-journey">
      <div ref={sceneRef} className="hero-scene">
        <div className="hero-portal" aria-hidden="true">
          <Image src="/images/hero-poster.webp" alt="" fill sizes="(max-aspect-ratio: 16/9) 178svh, 100vw" preload className="object-cover object-[58%_center] lg:object-center" />
        </div>
        <div className="hero-landscape" aria-hidden="true">
          <Image src="/images/mountain-final.webp" alt="" fill sizes="(max-aspect-ratio: 16/9) 135svh, 100vw" className="object-cover" />
        </div>
        <canvas ref={canvasRef} aria-hidden="true" className="hero-sequence" />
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
