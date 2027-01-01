
"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useOutsideClick } from "@/hooks/use-outside-click";
import { IconArrowUpRight, IconClose } from "@/components/icons";

export interface BentoGridProps {
  items: {
    id: string | number;
    title: string;
    subtitle?: string;
    description?: string;
    content: React.ReactNode;
    icon?: React.ReactNode;
    className?: string;
  }[];
}

export default function ExpandableBentoGrid({ items }: BentoGridProps) {
  const [active, setActive] = useState<
    (typeof items)[number] | null
  >(null);

  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActive(null);
      }
    };

    if (active) {
      document.body.style.overflow = "hidden";
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [active]);

  useOutsideClick(ref, () => setActive(null));

  return (
    <>
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            className="fixed inset-0 z-[10000] bg-[#101010]/80 backdrop-blur-sm"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {active && (
          <div className="fixed inset-0 top-16 z-[10001] grid place-items-center p-3 sm:p-6">
            <motion.div
              layoutId={`card-${active.title}-${id}`}
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-label={active.title}
              className="relative flex max-h-[calc(100dvh-5rem)] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl sm:rounded-3xl"
            >
              <motion.button
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActive(null)}
                aria-label="Close expanded card"
                className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#101010] text-white transition-colors duration-300 hover:bg-[#FFD400] hover:text-[#101010] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD400] active:scale-95"
              >
                <IconClose size={20} />
              </motion.button>

              <motion.div
                layoutId={`image-${active.title}-${id}`}
                className="flex min-h-[180px] items-center justify-center bg-[#FFD400] p-8 sm:min-h-[220px]"
              >
                {active.icon ? (
                  <div className="scale-[2.5] text-[#101010]">
                    {active.icon}
                  </div>
                ) : (
                  <div className="text-5xl font-black tracking-tighter text-[#101010]">
                    5TH.
                  </div>
                )}
              </motion.div>

              <div className="flex items-start justify-between gap-4 border-b border-black/10 p-5 sm:p-6">
                <div className="min-w-0">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#777]">
                    THE 5TH AVENUE · HIGHLIGHTS
                  </p>

                  <motion.h3
                    layoutId={`title-${active.title}-${id}`}
                    className="text-2xl font-black uppercase tracking-tight text-[#101010] sm:text-3xl"
                  >
                    {active.title}
                  </motion.h3>

                  {active.description && (
                    <motion.p
                      layoutId={`description-${active.title}-${id}`}
                      className="mt-2 max-w-md text-sm leading-relaxed text-[#666]"
                    >
                      {active.description}
                    </motion.p>
                  )}
                </div>

                <IconArrowUpRight size={24} className="mt-7 shrink-0 text-[#101010]" />
              </div>

              <div className="min-h-0 overflow-y-auto px-5 py-5 sm:px-6">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col gap-4 pb-4 text-sm leading-relaxed text-[#292929]"
                >
                  {active.content}
                </motion.div>
              </div>

              <div className="h-2 w-full bg-[#FFD400]" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ul className="grid w-full grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:gap-4">
        {items.map((item, index) => (
          <motion.li
            layoutId={`card-${item.title}-${id}`}
            key={item.id}
            className="list-none"
          >
            <motion.button
              type="button"
              layout
              onClick={() => setActive(item)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setActive(item);
                }
              }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : {
                      y: -5,
                      rotate: index % 2 === 0 ? -0.35 : 0.35,
                    }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 24,
              }}
              className={`group relative flex min-h-[112px] w-full items-center justify-between overflow-hidden rounded-2xl border border-black/10 p-4 text-left transition-colors duration-300 hover:border-[#FFD400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B59A00] sm:min-h-[130px] sm:p-5 ${
                item.className ?? "bg-[#F4F4F0] text-[#101010] hover:bg-[#FFD400]"
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full border border-current opacity-10 transition-transform duration-700 ease-out group-hover:scale-[1.8]"
              />

              <div className="relative flex min-w-0 items-center gap-4">
                <motion.div
                  layoutId={`image-${item.title}-${id}`}
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-[#101010] p-3 text-[#FFD400] transition-all duration-300 group-hover:rotate-[-6deg] group-hover:scale-105 group-hover:border-[#FFD400] sm:h-16 sm:w-16"
                >
                  {item.icon}
                </motion.div>

                <div className="min-w-0">
                  <motion.h3
                    layoutId={`title-${item.title}-${id}`}
                    className="text-base font-black uppercase tracking-tight text-current sm:text-lg"
                  >
                    {item.title}
                  </motion.h3>

                  {item.subtitle && (
                    <motion.p
                      layoutId={`description-${item.title}-${id}`}
                      className="mt-1 text-xs leading-relaxed text-current opacity-70 transition-opacity duration-300 group-hover:opacity-90 sm:text-sm"
                    >
                      {item.subtitle}
                    </motion.p>
                  )}
                </div>
              </div>

              <div className="relative ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-current/25 text-current transition-all duration-300 group-hover:rotate-45 group-hover:border-white/25 group-hover:bg-[#101010] group-hover:text-[#FFD400]">
                <IconArrowUpRight size={16} />
              </div>

              <span className="sr-only">
                Open {item.title} details
              </span>
            </motion.button>
          </motion.li>
        ))}
      </ul>
    </>
  );
}
