
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  MessageCircle,
  Play,
  Users,
  Zap,
} from "lucide-react";
import Image from "next/image";
import { HeroCard } from "./hero-card";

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

            <span className="rounded-full border border-black/20 px-3 py-2 text-[9px] font-bold uppercase tracking-wider transition-colors duration-300 group-hover:bg-[#101010] group-hover:text-[#FFD400]">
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
              <span className="inline-block text-white transition-transform duration-500 ease-out group-hover:translate-x-3">
                VOICE.
              </span>
            </h1>

            <p className="mt-7 max-w-[390px] text-sm leading-7 text-black/70 sm:text-base">
              And we're giving it a platform. Discover the people, opinions,
              games and stories making campus life entertaining.
            </p>

            <Link
              href="#latest-drops"
              className="hero-cta mt-8 inline-flex items-center gap-3 rounded-full px-6 py-4 text-[11px] font-bold uppercase tracking-[0.14em] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(16,16,16,0.15)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#101010] active:translate-y-0"
            >
              Explore 5th Avenue
              <ArrowUpRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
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
          className="pointer-events-none absolute -right-20 top-1/4 h-64 w-64 rounded-full border border-black/10 transition-transform duration-700 ease-out group-hover:scale-110 sm:h-80 sm:w-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-[32%] h-48 w-48 rounded-full border border-black/10 transition-transform duration-700 ease-out group-hover:-translate-x-5 group-hover:translate-y-4 sm:h-64 sm:w-64"
        />
      </HeroCard>

      {/* Reserved atmosphere feature */}
      <HeroCard
        delay={0.12}
        ariaLabel="Reserved visual feature area"
        className="group relative min-h-[310px] overflow-hidden rounded-[1.75rem] bg-[#101010] p-6 text-white sm:col-span-2 lg:col-span-5 lg:row-span-2 lg:min-h-[510px]"
      >
        <div className="flex h-full min-h-[260px] flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">
              The 5th Avenue experience
            </span>

            <span className="h-2 w-2 rounded-full bg-[#FFD400] transition-shadow duration-300 group-hover:shadow-[0_0_18px_5px_rgba(255,212,0,0.45)]" />
          </div>

          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <div className="relative mb-5 h-25 w-25 overflow-hidden rounded-full border border-white/15 bg-white transition-transform duration-700 ease-out group-hover:rotate-6 group-hover:scale-110">
              <Image
                src="/5th-av.png"
                alt="The 5th Avenue logo"
                fill
                sizes="100px"
                className="object-contain"
              />
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/45">
              Visual feature
            </p>

            <h2 className="mt-3 max-w-[320px] text-3xl font-black leading-tight tracking-[-0.055em] transition-colors duration-300 group-hover:text-[#FFD400] sm:text-4xl">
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

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/[0.06] transition-transform duration-700 group-hover:scale-125"
        />
      </HeroCard>

      {/* Watch */}
      <HeroCard
        delay={0.19}
        className="group min-h-[175px] rounded-[1.5rem] bg-[#F4F4F0] p-6 text-[#101010] transition-colors duration-300 hover:bg-[#FFD400] lg:col-span-6"
      >
        <Link
          href="#latest-drops"
          className="flex h-full flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
              01 / Watch
            </span>
            <span className="grid h-10 w-10 place-items-center rounded-full border border-black/15 transition-all duration-300 group-hover:rotate-[-12deg] group-hover:border-black group-hover:bg-[#101010] group-hover:text-[#FFD400]">
              <Play size={17} fill="currentColor" />
            </span>
          </div>

          <div>
            <h3 className="text-3xl font-black tracking-[-0.06em] transition-transform duration-300 group-hover:translate-x-1">
              Press play.
            </h3>
            <p className="mt-2 text-xs text-black/55 transition-colors group-hover:text-black/75">
              Videos, highlights and campus moments.
            </p>
          </div>
        </Link>
      </HeroCard>

      {/* Shows */}
      <HeroCard
        delay={0.25}
        className="group min-h-[175px] rounded-[1.5rem] bg-white p-6 text-[#101010] transition-colors duration-300 hover:bg-[#F4F4F0] lg:col-span-6"
      >
        <Link href="#shows" className="flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
              02 / Shows
            </span>
            <Zap
              size={20}
              className="transition-all duration-300 group-hover:rotate-12 group-hover:scale-125 group-hover:text-[#B59A00]"
            />
          </div>

          <div>
            <h3 className="text-3xl font-black tracking-[-0.06em] transition-transform duration-300 group-hover:translate-x-1">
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
        className="group min-h-[175px] rounded-[1.5rem] bg-[#101010] p-6 text-white transition-colors duration-300 hover:bg-[#242424] lg:col-span-6"
      >
        <Link
          href="#contact"
          className="flex h-full flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/55">
              03 / Participate
            </span>
            <Users
              size={20}
              className="text-[#FFD400] transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-8deg]"
            />
          </div>

          <div>
            <h3 className="text-3xl font-black tracking-[-0.06em] transition-transform duration-300 group-hover:translate-x-1">
              Get involved.
            </h3>
            <p className="mt-2 text-xs text-white/55">
              There's room for you here.
            </p>
          </div>
        </Link>
      </HeroCard>

      {/* About */}
      <HeroCard
        delay={0.37}
        className="group min-h-[175px] rounded-[1.5rem] bg-[#FFD400] p-6 text-[#101010] transition-colors duration-300 hover:bg-[#F0C900] lg:col-span-6"
      >
        <Link href="#about" className="flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
              04 / About
            </span>
            <MessageCircle
              size={20}
              className="transition-transform duration-300 group-hover:rotate-[-12deg] group-hover:scale-110"
            />
          </div>

          <div>
            <h3 className="text-3xl font-black tracking-[-0.06em] transition-transform duration-300 group-hover:translate-x-1">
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
