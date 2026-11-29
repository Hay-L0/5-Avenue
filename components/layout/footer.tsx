
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

const navigation = [
  { label: "Home", href: "#top" },
  { label: "About", href: "#about" },
  { label: "Highlights", href: "#highlights" },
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
    <footer className="flex min-h-svh flex-col justify-between bg-[#101010] px-6 py-12 text-white md:px-12 md:py-16 lg:px-20">
      <div className="flex items-center justify-between">
        <Link
          href="#top"
          className="text-xl font-black uppercase tracking-[-0.06em]"
        >
          {siteConfig.shortName}
          <span className="text-[#FFD400]">.</span>
        </Link>

        <span className="text-[10px] font-bold tracking-[0.2em] text-white/40">
          BELLS UNIVERSITY · NIGERIA
        </span>
      </div>

      <div className="grid gap-14 py-16 lg:grid-cols-[1.5fr_1fr] lg:items-end">
        <div>
          <p className="mb-6 text-xs font-bold tracking-[0.25em] text-[#FFD400]">
            THIS IS WHERE YOU COME IN.
          </p>

          <h2 className="max-w-4xl text-[clamp(3.5rem,10vw,9rem)] font-black uppercase leading-[0.82] tracking-[-0.085em]">
            THE STORY
            <br />
            DOESN&apos;T
            <br />
            <span className="text-[#FFD400]">END HERE.</span>
          </h2>

          <a
            href={siteConfig.contactPhoneHref}
            className="mt-10 inline-flex items-center gap-5 border border-[#FFD400] px-6 py-4 text-xs font-black uppercase tracking-widest text-[#FFD400] transition-colors duration-300 hover:bg-[#FFD400] hover:text-[#101010]"
          >
            TALK TO THE TEAM
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="grid grid-cols-2 gap-10">
          <div>
            <p className="mb-6 text-[10px] font-bold tracking-[0.2em] text-white/40">
              FIND YOUR WAY
            </p>

            <ul className="space-y-4">
              {navigation.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-sm font-semibold transition-colors hover:text-[#FFD400]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-6 text-[10px] font-bold tracking-[0.2em] text-white/40">
              FOLLOW THE CULTURE
            </p>

            <ul className="space-y-4">
              {platforms.map((platform) => (
                <li
                  key={platform}
                  className="text-sm font-semibold text-white/55"
                >
                  {platform}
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

      <div className="flex flex-col justify-between gap-5 border-t border-white/15 pt-7 md:flex-row md:items-end">
        <div>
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
