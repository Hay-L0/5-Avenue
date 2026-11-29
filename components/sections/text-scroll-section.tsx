
"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

const words = ["CAMPUS.", "CULTURE.", "UNFILTERED."];

function TextLine({
  reverse = false,
}: {
  reverse?: boolean;
}) {
  const { scrollY } = useScroll();
  const shouldReduceMotion = useReducedMotion();

  const x = useTransform(
    scrollY,
    (latest) => latest * (reverse ? 0.16 : -0.22),
  );

  return (
    <motion.div
      style={shouldReduceMotion ? undefined : { x }}
      className="flex w-max items-center gap-6 whitespace-nowrap py-2 md:gap-10"
    >
      {[0, 1, 2, 3].map((copy) => (
        <div
          key={copy}
          aria-hidden={copy > 0}
          className="flex items-center gap-6 md:gap-10"
        >
          {words.map((word, index) => (
            <span
              key={word}
              className={`text-[clamp(3rem,9vw,8rem)] font-black uppercase leading-[0.85] tracking-[-0.075em] ${
                reverse && index === 1
                  ? "text-transparent"
                  : "text-[#101010]"
              }`}
              style={
                reverse && index === 1
                  ? { WebkitTextStroke: "1.5px #101010" }
                  : undefined
              }
            >
              {word}
            </span>
          ))}

          <span className="text-4xl font-black md:text-6xl" aria-hidden="true">
            ✳
          </span>
        </div>
      ))}
    </motion.div>
  );
}

export function TextScrollSection() {
  return (
    <section
      className="flex min-h-svh flex-col justify-center overflow-hidden bg-[#FFD400] py-16"
      aria-label="Campus. Culture. Unfiltered."
    >
      <div className="mb-8 px-6 md:px-12">
        <p className="text-xs font-bold tracking-[0.25em] text-black/60">
          THE 5TH AVENUE WAY
        </p>
      </div>

      <div className="flex flex-col gap-3 overflow-hidden">
        <TextLine />
        <TextLine reverse />
      </div>

      <div className="mt-8 px-6 md:px-12">
        <p className="max-w-md text-sm font-medium leading-7 text-black/70">
          A platform for the voices, personalities and moments
          that make campus culture what it is.
        </p>
      </div>
    </section>
  );
}
