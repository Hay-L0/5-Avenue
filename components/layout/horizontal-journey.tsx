
"use client";

import {
  Children,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

type HorizontalJourneyProps = {
  children: ReactNode;
};

export function HorizontalJourney({
  children,
}: HorizontalJourneyProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const panels = Children.toArray(children);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const x = useTransform(
    scrollYProgress,
    [0, 1],
    [0, -distance],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || shouldReduceMotion) return;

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
  }, [panels.length, shouldReduceMotion]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#101010]"
      style={{
        height: shouldReduceMotion
          ? "auto"
          : `calc(100svh + ${distance}px)`,
      }}
    >
      <div
        className={
          shouldReduceMotion
            ? "relative"
            : "sticky top-0 h-svh overflow-hidden"
        }
      >
        <motion.div
          ref={trackRef}
          style={shouldReduceMotion ? undefined : { x }}
          className={
            shouldReduceMotion
              ? "flex flex-col"
              : "flex h-full w-max flex-row"
          }
        >
          {panels.map((panel, index) => (
            <div
              key={index}
              className={
                shouldReduceMotion
                  ? "relative min-h-svh w-full"
                  : "relative h-svh w-screen shrink-0 overflow-y-auto"
              }
            >
              {panel}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
