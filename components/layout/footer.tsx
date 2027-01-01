
import Link from "next/link";
import { IconArrowUpRight } from "@/components/icons";
import { AvenueSignOffMark } from "@/components/svg/avenue-illustrations";
import { siteConfig } from "@/lib/site-config";
import { BrandParticles } from "@/components/effects/BrandParticles";

const navigation = [
  { label: "Home", href: "/#top" },
  { label: "About", href: "/#about" },
  { label: "Highlights", href: "/#shows" },
  { label: "Latest Drops", href: "/#latest-drops" },
  { label: "Participate", href: "/participate" },
  { label: "Community", href: "/community" },
];

const platforms = [
  "Instagram",
  "TikTok",
  "YouTube",
  "Snapchat",
  "Facebook",
  "X",
];

export function Footer() {
  return (
    <footer
      id="contact"
      className="group/footer relative flex min-h-svh scroll-mt-20 flex-col justify-between overflow-hidden bg-[#101010] px-5 py-12 text-white sm:px-8 md:py-16 lg:px-10 xl:px-20"
    >
      <BrandParticles
        surface="dark"
        density="low"
        corners={["top-left", "top-right", "bottom-left"]}
        intensity={0.75}
        seed={505}
      />

      <div className="relative z-10 flex flex-col items-start justify-between gap-2 text-left sm:flex-row">
        <Link
          href="/#top"
          className="group/brand text-xl font-black uppercase tracking-[-0.06em]"
        >
          {siteConfig.shortName}
          <span className="text-[#FFD400] transition-colors duration-300 group-hover/brand:text-white">
            .
          </span>
        </Link>

        <span className="text-[10px] font-bold tracking-[0.2em] text-white/40">
          BELLS UNIVERSITY · NIGERIA
        </span>
      </div>

      <div className="relative z-10 grid gap-14 py-16 text-left lg:grid-cols-[1.5fr_1fr] lg:items-end">
        <div className="flex flex-col items-start">
          <p className="mb-6 text-xs font-bold tracking-[0.25em] text-[#FFD400]">
            THIS IS WHERE YOU COME IN.
          </p>

          <h2 className="max-w-4xl text-[clamp(3.2rem,10vw,9rem)] font-black uppercase leading-[0.84] tracking-[-0.085em]">
            THE STORY
            <br />
            DOESN&apos;T
            <br />
            <span className="inline-block text-[#FFD400] transition-transform duration-500 ease-out group-hover/footer:translate-x-2">
              END HERE.
            </span>
          </h2>

          <Link
            href="/contact"
            className="group/contact mt-10 inline-flex items-center gap-5 border border-[#FFD400] bg-transparent px-6 py-4 text-xs font-black uppercase tracking-widest text-[#FFD400] transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFD400] hover:text-[#101010] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD400] active:translate-y-0"
          >
            TALK TO THE TEAM
            <IconArrowUpRight
              size={17}
              className="transition-transform duration-300 group-hover/contact:-translate-y-1 group-hover/contact:translate-x-1"
            />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-10 text-left">
          <div>
            <p className="mb-6 text-[10px] font-bold tracking-[0.2em] text-white/40">
              FIND YOUR WAY
            </p>

            <ul className="space-y-4">
              {navigation.map((item) => (
                <li key={item.label} className="flex justify-start">
                  <Link
                    href={item.href}
                    className="group/nav relative inline-flex items-center gap-2 text-sm font-semibold text-white/70 transition-colors duration-300 hover:text-[#FFD400] focus-visible:text-[#FFD400] focus-visible:outline-none"
                  >
                    {item.label}
                    <IconArrowUpRight
                      size={13}
                      className="opacity-0 transition-all duration-300 group-hover/nav:-translate-y-0.5 group-hover/nav:translate-x-0.5 group-hover/nav:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div id="socials" className="scroll-mt-20">
            <p className="mb-6 text-[10px] font-bold tracking-[0.2em] text-white/40">
              FOLLOW THE CULTURE
            </p>

            <ul className="space-y-4">
              {platforms.map((platform, index) => (
                <li
                  key={platform}
                  className="group/platform flex w-fit items-center gap-2 text-sm font-semibold text-white/45 transition-all duration-300 hover:translate-x-1 hover:text-[#FFD400]"
                  style={{ transitionDelay: `${index * 15}ms` }}
                >
                  {platform}
                  <span
                    aria-hidden="true"
                    className="h-px w-0 bg-[#FFD400] transition-all duration-300 group-hover/platform:w-5"
                  />
                </li>
              ))}
            </ul>

            <p className="mt-5 max-w-[190px] text-[10px] leading-5 text-white/35">
              Official social destinations will be connected when the
              brand links are ready.
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-start justify-between gap-5 border-t border-white/15 pt-7 text-left md:flex-row md:items-end">
        <div>
          <AvenueSignOffMark className="mb-4" />
          <p className="text-2xl font-black uppercase tracking-[-0.06em]">
            CAMPUS. CULTURE. UNFILTERED.
          </p>
          <p className="mt-2 text-xs text-white/40">
            {siteConfig.tagline}
          </p>
        </div>

        <div className="text-xs leading-6 text-white/40 md:text-right">
          <p>{siteConfig.contactPhone}</p>
          <p>
            © {new Date().getFullYear()} {siteConfig.name}.
            All rights reserved.
          </p>
          <p>Made around campus. Made for the culture.</p>
        </div>
      </div>
    </footer>
  );
}
