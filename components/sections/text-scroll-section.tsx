
"use client";

import { motion, useReducedMotion } from "motion/react";
import { BrandParticles } from "@/components/effects/BrandParticles";

const words = ["CAMPUS.", "CULTURE.", "UNFILTERED."];

function TextLine({ reverse = false }: { reverse?: boolean }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      animate={
        shouldReduceMotion
          ? { x: 0 }
          : {
              x: reverse ? ["-25%", "0%"] : ["0%", "-25%"],
            }
      }
      transition={{
        duration: reverse ? 36 : 30,
        ease: "linear",
        repeat: Infinity,
        repeatType: "loop",
      }}
      whileHover={shouldReduceMotion ? undefined : { opacity: 0.82 }}
      className="group/marquee flex w-max items-center gap-6 whitespace-nowrap py-1 md:gap-10"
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
              className={`text-[clamp(3rem,9vw,8rem)] font-black uppercase leading-[0.85] tracking-[-0.075em] transition-colors duration-500 ${
                reverse && index === 1
                  ? "text-transparent group-hover/marquee:text-[#101010]"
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
        </div>
      ))}
    </motion.div>
  );
}

export function TextScrollSection() {
  return (
    <section
      className="relative flex flex-col justify-center overflow-hidden bg-[#FFD400] py-10 md:py-14"
      aria-label="Campus. Culture. Unfiltered."
    >
      <BrandParticles
        surface="yellow"
        density="low"
        corners={["top-left", "bottom-right"]}
        intensity={0.75}
        seed={353}
      />
      <div className="relative z-10 flex flex-col gap-2 overflow-hidden">
        <TextLine />
        <TextLine reverse />
      </div>
    </section>
  );
}
