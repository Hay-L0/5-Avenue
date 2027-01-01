import Link from "next/link";
import { IconArrowLeft } from "@/components/icons";
import { PageIntro } from "@/components/motion/page-intro";
import { NotFoundSignalMark } from "@/components/svg/avenue-illustrations";
import { BrandParticles } from "@/components/effects/BrandParticles";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[72vh] flex-col items-center justify-center overflow-hidden bg-white px-6 py-24 text-center text-[#101010]">
      <BrandParticles
        surface="light"
        density="low"
        corners={["top-left", "bottom-right"]}
        intensity={0.8}
        seed={909}
      />
      <PageIntro variant="minimal" className="relative z-10 flex max-w-lg flex-col items-center">
        <NotFoundSignalMark className="mb-8" />

        <span className="mb-4 text-[11px] font-bold uppercase tracking-[0.24em] text-[#101010]/55">
          404 — Page not found
        </span>

        <h1 className="text-[clamp(2.4rem,6vw,4rem)] font-black leading-[0.95] tracking-[-0.055em]">
          This page isn&apos;t here.
        </h1>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#101010]/65 sm:text-base">
          The address may have changed, or the page may not be live yet.
        </p>

        <Link
          href="/"
          className="group mt-8 inline-flex items-center gap-2.5 rounded-full bg-[#101010] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#FFD400] hover:text-[#101010]"
        >
          <IconArrowLeft
            size={16}
            className="transition-transform duration-300 group-hover:-translate-x-1"
          />
          Return home
        </Link>
      </PageIntro>
    </section>
  );
}
