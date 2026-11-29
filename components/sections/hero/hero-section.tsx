
import { ArrowUpRight } from "lucide-react";
import { HeroGrid } from "./hero-grid";

export function HeroSection() {
  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-[#FAF9F6] px-4 pb-16 pt-28 text-[#171717] sm:px-6 sm:pb-20 sm:pt-32 lg:px-10 lg:pt-36"
    >
      <div className="mx-auto w-full max-w-[1440px]">

        {/* Section introduction */}
        <div className="mb-7 flex flex-col justify-between gap-5 sm:mb-9 sm:flex-row sm:items-end">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#FF5A5F]" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-black/50">
                Welcome to The 5th Avenue
              </span>
            </div>

            <h2
              id="hero-heading"
              className="font-serif text-2xl font-normal tracking-tight sm:text-3xl"
            >
              An introduction to something distinct.
            </h2>
          </div>

          <a
            href="#highlights"
            className="group inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-[0.13em] text-black/60 transition-colors hover:text-[#FF5A5F]"
          >
            Explore the experience

            <ArrowUpRight
              size={16}
              className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </a>
        </div>

        {/* Bento composition */}
        <HeroGrid />

        {/* Bottom section marker */}
        <div className="mt-6 flex items-center justify-between border-t border-black/10 pt-5">
          <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-black/40">
            The 5th Avenue
          </span>

          <span className="text-[9px] uppercase tracking-[0.2em] text-black/40">
            Lagos · Nigeria
          </span>
        </div>
      </div>
    </section>
  );
}
