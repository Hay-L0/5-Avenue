import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Clapperboard,
  MessageCircle,
  Play,
  Users,
  Zap,
} from "lucide-react";

import { HeroCard } from "./hero-card";

import Image from "next/image";

export function HeroGrid() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:gap-4">
      {/* Main brand introduction */}
      <HeroCard
        delay={0.05}
        ariaLabel="Introduction to 5th Avenue"
        className="group relative min-h-[430px] rounded-[1.75rem] bg-[#FFD400] p-7 text-[#101010] sm:col-span-2 sm:p-10 lg:col-span-7 lg:row-span-2 lg:min-h-[510px]"
      >
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
              5th Avenue / Bells University
            </span>

            <span className="rounded-full border border-black/20 px-3 py-2 text-[9px] font-bold uppercase tracking-wider">
              Campus media
            </span>
          </div>

          <div className="max-w-[650px] py-12">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em]">
              Creativity. Conversations. Fun.
            </p>

            <h1 className="text-[clamp(3.7rem,8vw,7.4rem)] font-black leading-[0.82] tracking-[-0.085em]">
              CAMPUS
              <br />
              HAS A
              <br />
              <span className="text-white">VOICE.</span>
            </h1>

            <p className="mt-7 max-w-[390px] text-sm leading-7 text-black/70 sm:text-base">
              And we're giving it a platform. Discover the people, opinions,
              games and stories making campus life entertaining.
            </p>

            <Link
              href="#latest-drops"
              className="hero-cta mt-8 inline-flex items-center gap-3 rounded-full px-6 py-4 text-[11px] font-bold uppercase tracking-[0.14em]"
            >
              Explore 5th Avenue
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="flex items-center justify-between border-t border-black/20 pt-5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/50">
              Your campus. Your stories.
            </span>

            <ArrowDownRight
              size={22}
              className="transition-transform duration-300 group-hover:translate-x-1 group-hover:translate-y-1"
            />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-1/4 h-64 w-64 rounded-full border border-black/10 sm:h-80 sm:w-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-[32%] h-48 w-48 rounded-full border border-black/10 sm:h-64 sm:w-64"
        />
      </HeroCard>

      {/* Reserved atmosphere feature */}
      <HeroCard
        delay={0.12}
        ariaLabel="Reserved visual feature area"
        className="relative min-h-[310px] overflow-hidden rounded-[1.75rem] bg-[#101010] p-6 text-white sm:col-span-2 lg:col-span-5 lg:row-span-2 lg:min-h-[510px]"
      >
        <div className="flex h-full min-h-[260px] flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">
              The 5th Avenue experience
            </span>

            <span className="h-2 w-2 rounded-full bg-[#FFD400]" />
          </div>

          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <div className="relative mb-5 h-25 w-25 overflow-hidden rounded-full border border-white/15 bg-white">
              <Image
                src="/5th-av.png"
                alt="The 5th Avenue logo"
                fill
                sizes="164px"
                className="object-contain"
              />
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/45">
              Visual feature
            </p>

            <h2 className="mt-3 max-w-[320px] text-3xl font-black leading-tight tracking-[-0.055em] sm:text-4xl">
              YOUR NEXT
              <br />
              BIG IDEA.
            </h2>

            <p className="mt-4 max-w-[260px] text-xs leading-6 text-white/50">
              This space is reserved for the interactive atmosphere concept
              we'll develop together.
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-white/15 pt-5">
            <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/40">
              Creative space / 001
            </span>
            <span className="text-[9px] uppercase tracking-[0.18em] text-[#FFD400]">
              Coming together
            </span>
          </div>
        </div>
      </HeroCard>

      {/* Watch */}
      <HeroCard
        delay={0.19}
        className="min-h-[175px] rounded-[1.5rem] bg-[#F4F4F0] p-6 text-[#101010] transition-colors lg:col-span-6"
      >
        <Link
          href="#latest-drops"
          className="flex h-full flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
              01 / Watch
            </span>
            <Play size={19} />
          </div>

          <div>
            <h3 className="text-3xl font-black tracking-[-0.06em]">
              Press play.
            </h3>
            <p className="mt-2 text-xs text-black/55">
              Videos, highlights and campus moments.
            </p>
          </div>
        </Link>
      </HeroCard>

      {/* Shows */}
      <HeroCard
        delay={0.25}
        className="min-h-[175px] rounded-[1.5rem] bg-white p-6 text-[#101010] transition-colors lg:col-span-6"
      >
        <Link href="#shows" className="flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
              02 / Shows
            </span>
            <Zap size={19} />
          </div>

          <div>
            <h3 className="text-3xl font-black tracking-[-0.06em]">
              Find your show.
            </h3>
            <p className="mt-2 text-xs text-black/55">
              Debates, games, interviews and more.
            </p>
          </div>
        </Link>
      </HeroCard>

      {/* Participate */}
      <HeroCard
        delay={0.31}
        className="min-h-[175px] rounded-[1.5rem] bg-[#101010] p-6 text-white transition-colors lg:col-span-6"
      >
        <Link
          href="#participate"
          className="flex h-full flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/55">
              03 / Participate
            </span>
            <Users size={19} className="text-[#FFD400]" />
          </div>

          <div>
            <h3 className="text-3xl font-black tracking-[-0.06em]">
              Get involved.
            </h3>
            <p className="mt-2 text-xs text-white/55">
              There's room for you here.
            </p>
          </div>
        </Link>
      </HeroCard>

      {/* Conversations */}
      <HeroCard
        delay={0.37}
        className="min-h-[175px] rounded-[1.5rem] bg-[#FFD400] p-6 text-[#101010] transition-colors lg:col-span-6"
      >
        <Link href="#about" className="flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
              04 / About
            </span>
            <MessageCircle size={19} />
          </div>

          <div>
            <h3 className="text-3xl font-black tracking-[-0.06em]">
              What's the story?
            </h3>
            <p className="mt-2 text-xs text-black/60">
              Get to know the people behind the platform.
            </p>
          </div>
        </Link>
      </HeroCard>
    </div>
  );
}
