
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  MoveUpRight,
  Sparkles,
} from "lucide-react";

import { HeroCard } from "./hero-card";

export function HeroGrid() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:gap-4">

      {/* Main introduction card */}
      <HeroCard
        delay={0.05}
        ariaLabel="Introduction to The 5th Avenue"
        className="group relative min-h-[390px] rounded-[1.75rem] bg-[#F0ECE5] p-7 text-[#171717] sm:col-span-2 sm:p-10 lg:col-span-7 lg:row-span-2 lg:min-h-[510px]"
      >
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/50">
              The 5th Avenue / 001
            </span>

            <span className="flex items-center gap-2 rounded-full border border-black/10 px-3 py-1.5 text-[10px] uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B8F400]" />
              Discover something different
            </span>
          </div>

          <div className="max-w-[650px] py-12">
            <p className="mb-5 text-xs font-medium uppercase tracking-[0.2em] text-black/50">
              An introduction
            </p>

            <h1 className="font-serif text-[clamp(3.5rem,8vw,7.2rem)] leading-[0.88] tracking-[-0.065em]">
              Not just
              <br />
              another
              <br />
              <span className="italic text-[#8A8176]">
                avenue.
              </span>
            </h1>

            <p className="mt-7 max-w-[390px] text-sm leading-7 text-black/60 sm:text-base">
              A different perspective, a distinctive experience,
              and a place where the details matter.
            </p>

            <Link
              href="#about"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#171717] px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-white transition-all duration-300 hover:bg-[#FF5A5F] hover:text-[#171717]"
            >
              Discover our story
              <MoveUpRight size={16} />
            </Link>
          </div>

          <div className="flex items-end justify-between border-t border-black/10 pt-5">
            <span className="text-[10px] uppercase tracking-[0.18em] text-black/40">
              A closer look starts here
            </span>

            <ArrowDownRight
              size={22}
              className="transition-transform duration-300 group-hover:translate-x-1 group-hover:translate-y-1"
            />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-1/4 h-64 w-64 rounded-full border border-black/[0.06] sm:h-80 sm:w-80"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-[32%] h-48 w-48 rounded-full border border-black/[0.06] sm:h-64 sm:w-64"
        />
      </HeroCard>

      {/* Visual feature card */}
      <HeroCard
        delay={0.12}
        ariaLabel="The 5th Avenue visual feature"
        className="group relative min-h-[310px] rounded-[1.75rem] bg-[#292824] p-6 text-white sm:col-span-2 lg:col-span-5 lg:row-span-2 lg:min-h-[510px]"
      >
        <div className="relative flex h-full min-h-[260px] flex-col justify-between overflow-hidden">
          <div className="relative z-10 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/50">
              The atmosphere
            </span>

            <Sparkles size={18} className="text-[#FFB703]" />
          </div>

          {/* Abstract architectural artwork */}
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="relative h-[270px] w-[270px] max-w-full">
              <div className="absolute left-1/2 top-1/2 h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-white/20 transition-transform duration-700 group-hover:rotate-[55deg]" />

              <div className="absolute left-1/2 top-1/2 h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-white/30" />

              <div className="absolute left-1/2 top-1/2 h-[45%] w-[45%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF5A5F] transition-transform duration-700 group-hover:scale-110" />

              <div className="absolute left-1/2 top-1/2 h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#B8F400]" />

              <span className="absolute left-0 top-1/2 text-[9px] uppercase tracking-[0.2em] text-white/40">
                05
              </span>

              <span className="absolute bottom-0 right-0 text-[9px] uppercase tracking-[0.2em] text-white/40">
                Perspective
              </span>
            </div>
          </div>

          <div className="relative z-10 mt-auto flex items-end justify-between border-t border-white/15 pt-5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">
                More than a first impression
              </p>

              <h2 className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">
                See things
                <br />
                differently.
              </h2>
            </div>

            <span className="grid h-11 w-11 place-items-center rounded-full border border-white/20 transition-all duration-300 group-hover:border-[#FFB703] group-hover:bg-[#FFB703] group-hover:text-black">
              <ArrowUpRight size={19} />
            </span>
          </div>
        </div>
      </HeroCard>

      {/* About card */}
      <HeroCard
        delay={0.19}
        className="group min-h-[190px] min-w-[270px] rounded-[1.5rem] bg-[#B8F400] p-6 text-[#171717] transition-colors"
      >
        <Link href="#about" className="flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
              01 / About
            </span>
            <ArrowUpRight size={19} />
          </div>

          <div>
            <h3 className="font-serif text-3xl tracking-tight">
              Our story.
            </h3>
            <p className="mt-2 text-xs text-black/60">
              The thinking behind the name.
            </p>
          </div>
        </Link>
      </HeroCard>

      {/* Highlights card */}
      <HeroCard
        delay={0.25}
        className="group min-h-[190px] min-w-[270px] rounded-[1.5rem] bg-[#3A86FF] p-6 text-white"
      >
        <Link
          href="#highlights"
          className="flex h-full flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
              02 / Highlights
            </span>
            <ArrowUpRight size={19} />
          </div>

          <div>
            <h3 className="font-serif text-3xl tracking-tight">
              The details.
            </h3>
            <p className="mt-2 text-xs text-white/75">
              Explore what makes us distinct.
            </p>
          </div>
        </Link>
      </HeroCard>

      {/* Services card */}
      <HeroCard
        delay={0.31}
        className="group min-h-[190px] min-w-[270px] rounded-[1.5rem] bg-[#8338EC] p-6 text-white"
      >
        <Link
          href="#highlights"
          className="flex h-full flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
              03 / Explore
            </span>
            <ArrowUpRight size={19} />
          </div>

          <div>
            <h3 className="font-serif text-3xl tracking-tight">
              What we do.
            </h3>
            <p className="mt-2 text-xs text-white/75">
              Discover the experience.
            </p>
          </div>
        </Link>
      </HeroCard>

      {/* Contact card */}
      <HeroCard
        delay={0.37}
        className="group min-h-[190px] min-w-[270px] rounded-[1.5rem] bg-[#FFB703] p-6 text-[#171717]"
      >
        <Link
          href="#contact"
          className="flex h-full flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
              04 / Contact
            </span>
            <ArrowUpRight size={19} />
          </div>

          <div>
            <h3 className="font-serif text-3xl tracking-tight">
              Your move.
            </h3>
            <p className="mt-2 text-xs text-black/60">
              Let's start a conversation.
            </p>
          </div>
        </Link>
      </HeroCard>
    </div>
  );
}
