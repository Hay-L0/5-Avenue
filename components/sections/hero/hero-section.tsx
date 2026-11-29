
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { HeroGrid } from "./hero-grid";

export function HeroSection() {
  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-white px-4 pb-12 pt-20 text-[#101010] sm:px-6 sm:pb-16 sm:pt-24 lg:px-10"
    >
      <div className="mx-auto w-full max-w-[1440px]">

        <div className="mb-7 flex flex-col justify-between gap-5 sm:mb-9 sm:flex-row sm:items-end">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[3px] w-8 bg-[#FFD400]" />

              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-black/50">
                Welcome to The 5th Avenue
              </span>
            </div>

            <h2
              id="hero-heading"
              className="max-w-2xl text-2xl font-black tracking-[-0.055em] sm:text-3xl"
            >
              Where campus culture meets entertainment.
            </h2>
          </div>

          <Link
            href="#shows"
            className="group inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-black/60 transition-colors hover:text-black"
          >
            Explore our shows

            <ArrowUpRight
              size={16}
              className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </Link>
        </div>

        <HeroGrid />

        <div className="mt-6 flex items-center justify-between border-t border-black/10 pt-5">
          <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-black/40">
            The 5th Avenue
          </span>

          <span className="text-[9px] uppercase tracking-[0.2em] text-black/40">
            Bells University · Nigeria
          </span>
        </div>
      </div>
    </section>
  );
}
