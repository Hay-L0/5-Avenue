
"use client";

import { useState } from "react";
import {
  IconArrowUpRight,
  IconClock,
  IconPlay,
  IconVideo,
} from "@/components/icons";
import { MaskReveal } from "@/components/motion/section-choreography";
import { BroadcastSignalWave } from "@/components/svg/avenue-illustrations";
import { BrandParticles } from "@/components/effects/BrandParticles";

const categories = ["All", "Debates", "Interviews", "Challenges", "Behind the scenes"];

const videos = [
  {
    id: 1,
    title: "The conversation everyone has an opinion on.",
    category: "Debates",
    duration: "12:45",
    date: "COMING SOON",
  },
  {
    id: 2,
    title: "How well do Bells students really know each other?",
    category: "Challenges",
    duration: "08:32",
    date: "COMING SOON",
  },
  {
    id: 3,
    title: "Behind the scenes of a 5th Avenue production.",
    category: "Behind the scenes",
    duration: "06:18",
    date: "COMING SOON",
  },
  {
    id: 4,
    title: "Unfiltered conversations with campus voices.",
    category: "Interviews",
    duration: "15:20",
    date: "COMING SOON",
  },
];

function VideoPlaceholder({
  featured = false,
  duration,
}: {
  featured?: boolean;
  duration: string;
}) {
  return (
    <div
      className={`group/thumbnail relative flex aspect-video w-full items-center justify-center overflow-hidden border border-white/10 bg-[#202020] ${
        featured ? "rounded-xl" : "rounded-lg"
      }`}
    >
      {/* Thumbnail placeholder grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[70%] w-[70%] rounded-full border border-white/10 transition-transform duration-700 group-hover/thumbnail:scale-125"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[48%] w-[48%] rounded-full border border-[#FFD400]/20 transition-transform duration-700 group-hover/thumbnail:scale-110"
      />

      <div className="relative z-10 flex flex-col items-center gap-3">
        <div
          className={`grid place-items-center rounded-full border border-[#FFD400]/50 bg-[#FFD400] text-[#101010] shadow-[0_0_30px_rgba(255,212,0,0.12)] transition-all duration-300 group-hover/thumbnail:scale-110 group-hover/thumbnail:rotate-[-8deg] ${
            featured ? "h-16 w-16" : "h-12 w-12"
          }`}
        >
          <IconPlay
            size={featured ? 24 : 16}
            className={featured ? "ml-0.5" : ""}
          />
        </div>

        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">
          Thumbnail placeholder
        </span>
      </div>

      <div className="absolute bottom-3 left-3 flex items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded bg-black/60 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-white/60 backdrop-blur-sm">
          <IconVideo size={12} />
          Video
        </span>
      </div>

      <span className="absolute bottom-3 right-3 rounded bg-black/75 px-2 py-1 text-[10px] font-semibold tabular-nums text-white">
        {duration}
      </span>
    </div>
  );
}

export function LatestDropsSection() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredVideos =
    activeCategory === "All"
      ? videos
      : videos.filter((video) => video.category === activeCategory);

  return (
    <section
      id="latest-drops"
      className="relative overflow-hidden bg-[#101010] px-5 py-24 text-white sm:px-8 lg:px-10 lg:py-32"
    >
      <BrandParticles
        surface="dark"
        density="low"
        corners={["top-left", "top-right", "bottom-right"]}
        intensity={0.75}
        seed={303}
      />

      <div className="relative z-10 mx-auto max-w-[1180px]">
        {/* Section heading */}
        <div className="mb-12 flex flex-col items-start justify-between gap-6 text-left sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center justify-start gap-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD400]">
                The content desk / 003
              </span>
              <BroadcastSignalWave />
            </div>

            <MaskReveal>
              <h2 className="mt-4 text-5xl font-black leading-[0.9] tracking-[-0.075em] sm:text-6xl">
                LATEST
                <br />
                FROM HERE.
              </h2>
            </MaskReveal>
          </div>

          <p className="max-w-sm text-sm leading-7 text-white/50">
            Conversations, shows and moments worth watching.
            Your front-row seat to everything happening around campus.
          </p>
        </div>

        {/* Featured video */}
        <div className="group/featured mb-16 grid gap-6 lg:grid-cols-[1.45fr_0.8fr] lg:items-center">
          <div className="relative">
            <VideoPlaceholder featured duration="12:45" />

            <span className="absolute left-4 top-4 rounded-full bg-[#FFD400] px-3 py-2 text-[9px] font-black uppercase tracking-[0.16em] text-[#101010]">
              Featured drop
            </span>
          </div>

          <div className="flex flex-col items-start text-left">
            <div className="mb-5 flex flex-wrap items-center justify-start gap-3 text-[9px] font-bold uppercase tracking-[0.16em] text-white/40">
              <span className="text-[#FFD400]">Featured video</span>
              <span>·</span>
              <span>Coming soon</span>
            </div>

            <h3 className="max-w-md text-3xl font-black leading-[1.05] tracking-[-0.055em] transition-colors duration-300 group-hover/featured:text-[#FFD400] sm:text-4xl">
              Your featured video title will live right here.
            </h3>

            <p className="mt-5 max-w-md text-sm leading-7 text-white/50">
              This space is reserved for the latest headline production.
              When the backend is connected, its thumbnail, title,
              description and video destination will be populated
              automatically.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-start gap-4 border-t border-white/15 pt-5 text-[10px] font-semibold uppercase tracking-wider text-white/40">
              <span>Category</span>
              <span className="text-white/20">/</span>
              <span>Date published</span>
              <span className="text-white/20">/</span>
              <span>Duration</span>
            </div>

            <div className="mt-7 inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFD400]">
              <span>Featured content slot</span>
              <IconArrowUpRight size={16} />
            </div>
          </div>
        </div>

        {/* Feed heading and category filters */}
        <div className="mb-7 flex flex-col justify-between gap-6 border-t border-white/15 pt-8">
          <div className="flex flex-col items-start justify-between gap-2 text-left sm:flex-row sm:items-end">
            <div>
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">
                Explore the archive
              </span>
              <h3 className="mt-2 text-2xl font-black uppercase tracking-[-0.05em]">
                More to watch<span className="text-[#FFD400]">.</span>
              </h3>
            </div>

            <span className="hidden text-[10px] font-bold uppercase tracking-wider text-white/35 sm:block">
              {filteredVideos.length} content slots
            </span>
          </div>

          <div className="flex flex-wrap justify-start gap-2 pb-2 sm:flex-nowrap sm:overflow-x-auto">
            {categories.map((category) => {
              const isActive = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={isActive}
                  className={`shrink-0 rounded-full border px-4 py-2.5 text-[9px] font-bold uppercase tracking-[0.12em] transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD400] active:scale-95 ${
                    isActive
                      ? "border-[#FFD400] bg-[#FFD400] text-[#101010]"
                      : "border-white/15 bg-transparent text-white/50 hover:border-[#FFD400]/60 hover:bg-[#FFD400]/10 hover:text-[#FFD400]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Video card grid */}
        <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {filteredVideos.map((video, index) => (
            <article key={video.id} className="group/card min-w-0">
              <VideoPlaceholder duration={video.duration} />

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#FFD400]">
                  {video.category}
                </span>

                <span className="flex items-center gap-1 text-[9px] font-medium uppercase tracking-wider text-white/30">
                  <IconClock size={11} />
                  {video.date}
                </span>
              </div>

              <h4 className="mt-3 text-base font-bold leading-snug tracking-tight text-white/85 transition-colors duration-300 group-hover/card:text-[#FFD400]">
                {video.title}
              </h4>

              <div className="mt-4 h-px w-full bg-white/10">
                <div className="h-full w-0 bg-[#FFD400] transition-all duration-500 group-hover/card:w-full" />
              </div>

              <span className="sr-only">
                Video preview placeholder {index + 1}
              </span>
            </article>
          ))}
        </div>

        {/* Future backend note */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-left sm:flex-row">
          <p className="max-w-xl text-[10px] leading-6 text-white/35">
            Content previews are structural placeholders. Video uploads,
            thumbnails, metadata, categories and playback links will be
            connected to the content dashboard later.
          </p>

          <span className="shrink-0 text-[9px] font-bold uppercase tracking-[0.18em] text-[#FFD400]">
            The archive is taking shape / 5A
          </span>
        </div>
      </div>
    </section>
  );
}
