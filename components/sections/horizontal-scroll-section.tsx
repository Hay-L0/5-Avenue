
"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";

const chapters = [
  {
    number: "01",
    category: "THE CONVERSATIONS",
    title: "EVERY VOICE HAS A PLACE.",
    description:
      "Debates, interviews and honest conversations about the things happening around campus.",
    label: "Explore conversations",
    href: "#latest-drops",
    theme: "dark",
  },
  {
    number: "02",
    category: "THE ENTERTAINMENT",
    title: "NOTHING IS EVER JUST ORDINARY.",
    description:
      "Games, challenges, comedy and unexpected moments worth sharing.",
    label: "See what we're making",
    href: "#highlights",
    theme: "yellow",
  },
  {
    number: "03",
    category: "THE PEOPLE",
    title: "YOU ARE PART OF THE STORY.",
    description:
      "Step in front of the camera, pitch an idea or become part of the creative team.",
    label: "Get involved",
    href: "#participate",
    theme: "light",
  },
  {
    number: "04",
    category: "THE CULTURE",
    title: "MADE HERE. FELT EVERYWHERE.",
    description:
      "A growing collection of campus moments, personalities and stories from Bells.",
    label: "Meet 5th Avenue",
    href: "#contact",
    theme: "dark",
  },
] as const;

const themeStyles = {
  dark: {
    card: "bg-[#202020] text-white border-white/10",
    muted: "text-white/55",
  },
  yellow: {
    card: "bg-[#FFD400] text-[#101010] border-[#FFD400]",
    muted: "text-black/60",
  },
  light: {
    card: "bg-[#F4F4F0] text-[#101010] border-white",
    muted: "text-black/55",
  },
};

export function HorizontalScrollSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      setDistance(
        Math.max(0, track.scrollWidth - window.innerWidth),
      );
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="avenue-experience"
      className="relative bg-[#101010] text-white"
      style={{
        height: shouldReduceMotion
          ? "auto"
          : `calc(100vh + ${distance}px)`,
      }}
      aria-label="Explore the 5th Avenue experience"
    >
      <div
        className={`top-0 flex flex-col justify-center py-12 ${
          shouldReduceMotion
            ? "relative"
            : "sticky h-screen overflow-hidden"
        }`}
      >
        <div className="mb-8 flex items-end justify-between px-6 md:px-12 lg:px-20">
          <div>
            <p className="mb-3 text-xs font-bold tracking-[0.25em] text-[#FFD400]">
              TAKE A WALK THROUGH THE AVENUE
            </p>

            <h2 className="max-w-xl text-3xl font-bold uppercase leading-[0.95] tracking-tight md:text-5xl">
              MORE THAN A MEDIA BRAND.
              <br />
              <span className="text-[#FFD400]">
                A CAMPUS MOVEMENT.
              </span>
            </h2>
          </div>

          <span className="hidden text-xs font-bold tracking-widest text-white/50 md:block">
            SCROLL TO EXPLORE ↘
          </span>
        </div>

        <motion.div
          ref={trackRef}
          style={shouldReduceMotion ? undefined : { x }}
          className={`flex w-max gap-4 px-6 md:gap-6 md:px-12 lg:px-20 ${
            shouldReduceMotion ? "flex-wrap" : ""
          }`}
        >
          {chapters.map((chapter) => {
            const styles = themeStyles[chapter.theme];

            return (
              <article
                key={chapter.number}
                className={`relative flex min-h-[52vh] w-[82vw] max-w-[680px] flex-col justify-between border p-6 md:min-h-[58vh] md:w-[58vw] md:p-10 lg:w-[44vw] ${styles.card}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold tracking-widest">
                    {chapter.number} / 04
                  </span>
                  <span className="text-[10px] font-bold tracking-[0.2em]">
                    5TH AVENUE
                  </span>
                </div>

                <div className="max-w-xl">
                  <p className={`mb-5 text-xs font-bold tracking-[0.2em] ${styles.muted}`}>
                    {chapter.category}
                  </p>

                  <h3 className="max-w-lg text-4xl font-black uppercase leading-[0.9] tracking-[-0.06em] md:text-6xl lg:text-7xl">
                    {chapter.title}
                  </h3>

                  <p className={`mt-6 max-w-md text-sm leading-7 md:text-base ${styles.muted}`}>
                    {chapter.description}
                  </p>
                </div>

                <a
                  href={chapter.href}
                  className="group flex w-fit items-center gap-4 border-b border-current pb-2 text-xs font-bold uppercase tracking-widest"
                >
                  {chapter.label}
                  <span className="transition-transform duration-300 group-hover:translate-x-2">
                    →
                  </span>
                </a>

                <span className="pointer-events-none absolute bottom-5 right-6 text-7xl font-black opacity-[0.06] md:text-9xl">
                  {chapter.number}
                </span>
              </article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
