
import Link from "next/link";
import { IconArrowUpRight } from "@/components/icons";
import { HairlineDraw, MaskReveal } from "@/components/motion/section-choreography";
import { CampusStoryCompass } from "@/components/svg/avenue-illustrations";
import { BrandParticles } from "@/components/effects/BrandParticles";

export function IntroSection() {
  return (
    <section
      className="group/intro relative overflow-hidden bg-[#F4F4F0] px-5 py-24 sm:px-8 lg:px-10 lg:py-32"
      id="about"
    >
      <BrandParticles
        surface="light"
        density="low"
        corners={["top-left", "top-right", "bottom-left"]}
        intensity={0.8}
        seed={202}
      />

      <div className="relative z-10 mx-auto grid max-w-[1180px] gap-12 text-left lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
        <div className="flex flex-col items-start">
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/45">
            More than just content / 001
          </span>

          <MaskReveal>
            <h2 className="mt-5 max-w-md text-5xl font-black leading-[0.95] tracking-[-0.075em] sm:text-6xl">
              THIS IS
              <br />
              OUR
              <br />
              <span className="inline-block text-[#B59A00] transition-transform duration-500 ease-out group-hover/intro:translate-x-2">
                CAMPUS.
              </span>
            </h2>
          </MaskReveal>

          <HairlineDraw className="mt-8 max-w-[180px]" colorClass="bg-[#101010]/20" delay={0.12} />

          <CampusStoryCompass className="mt-8 hidden h-32 w-32 lg:block" />
        </div>

        <div className="flex flex-col items-start justify-between gap-8">
          <div>
            <p className="max-w-[650px] text-xl font-semibold leading-relaxed tracking-tight sm:text-2xl">
              5th Avenue is a digital media and entertainment brand
              bringing creativity, conversations and fun to the
              Bells University community.
            </p>

            <p className="mt-6 max-w-[580px] text-sm leading-8 text-black/60">
              We create opportunities for students to express themselves,
              share their opinions, discover new personalities and enjoy
              the moments that make campus life memorable. From debates
              and interviews to games, challenges and comedy, this is a
              space where campus stories can take centre stage.
            </p>
          </div>

          <Link
            href="/participate"
            className="group/link relative inline-flex w-fit items-center gap-3 pb-3 text-xs font-bold uppercase tracking-[0.15em] text-[#101010] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B59A00]"
          >
            Be part of the story

            <span className="absolute bottom-0 left-0 h-px w-full origin-left bg-black/25 transition-transform duration-300 group-hover/link:scale-x-0" />
            <span className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-[#B59A00] transition-transform duration-500 ease-out group-hover/link:scale-x-100" />

            <IconArrowUpRight
              size={17}
              className="transition-transform duration-300 group-hover/link:-translate-y-1 group-hover/link:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
