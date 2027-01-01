
import Link from "next/link";
import { IconArrowUpRight } from "@/components/icons";
import { HeroGrid } from "./hero-grid";
import { HeroOpeningChoreography } from "./hero-opening-choreography";
import { BrandParticles } from "@/components/effects/BrandParticles";

export function HeroSection() {
  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-white px-5 pb-12 pt-20 text-[#101010] sm:px-8 sm:pb-16 sm:pt-24 lg:px-10"
    >
      <BrandParticles
        surface="light"
        density="medium"
        corners={["top-left", "top-right", "bottom-left", "bottom-right"]}
        intensity={0.85}
        seed={101}
      />

      <HeroOpeningChoreography>
        <div className="relative z-10 mx-auto w-full max-w-[1440px]">
          <div className="mb-7 flex flex-col items-start justify-between gap-5 text-left sm:mb-9 sm:flex-row sm:items-end">
            <div className="flex flex-col items-start">
              <div className="hero-display-line mb-4 flex items-center justify-start gap-3">
                <span className="h-[3px] w-8 bg-[#FFD400]" />

                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-black/50">
                  Welcome to The 5th Avenue
                </span>
              </div>

              <h2
                id="hero-heading"
                className="hero-display-line max-w-2xl text-2xl font-black tracking-[-0.055em] sm:text-3xl"
              >
                Where campus culture meets entertainment.
              </h2>
            </div>

            <Link
              href="#shows"
              className="hero-display-line group inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-black/60 transition-colors hover:text-black"
            >
              Explore our shows

              <IconArrowUpRight
                size={16}
                className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </Link>
          </div>

          <HeroGrid />

          <div className="mt-6 flex flex-col items-start justify-between gap-1.5 border-t border-black/10 pt-5 text-left sm:flex-row">
            <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-black/40">
              The 5th Avenue
            </span>

            <span className="text-[9px] uppercase tracking-[0.2em] text-black/40">
              Bells University · Nigeria
            </span>
          </div>
        </div>
      </HeroOpeningChoreography>
    </section>
  );
}
