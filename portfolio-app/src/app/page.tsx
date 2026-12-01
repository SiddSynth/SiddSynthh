import Navbar from "@/components/Navbar";
import CustomCursor from "@/components/CustomCursor";
import AmbientBackground from "@/components/AmbientBackground";
import HeroChapter from "@/components/HeroChapter";
import WorkChapter from "@/components/WorkChapter";
import SystemChapter from "@/components/SystemChapter";
import ExperimentsChapter from "@/components/ExperimentsChapter";
import PersonChapter from "@/components/PersonChapter";
import NextHorizonChapter from "@/components/NextHorizonChapter";

export default function Home() {
  return (
    <>
      {/* Precision Subtle Custom Cursor */}
      <CustomCursor />

      {/* Atmospheric Stardust Decrescendo Canvas */}
      <AmbientBackground />

      {/* Global Chapter Navigation */}
      <Navbar />

      {/* Main 7-Chapter Cinematic Journey */}
      <main className="relative min-h-screen bg-[#09090b] text-[#f4f4f6]">
        {/* Chapters 01 & 02: The Infinite Horizon → The Discovery */}
        <HeroChapter />

        {/* Chapter 03: The Work (Artifact-Grade Projects) */}
        <WorkChapter />

        {/* Chapter 04: The System (Living Pipeline) */}
        <SystemChapter />

        {/* Chapter 05: The Experiments (Curiosity Labs) */}
        <ExperimentsChapter />

        {/* Chapter 06: The Person (Manifesto, Experience & Skills) */}
        <PersonChapter />

        {/* Chapter 07: The Next Horizon & Minimal Footer */}
        <NextHorizonChapter />
      </main>
    </>
  );
}
