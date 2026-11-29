
"use client";

import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type HTMLAttributes,
} from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "motion/react";

type ScrambleTrigger = "mount" | "inView" | "hover" | "focus";

type ScrambleTextProps = {
  children: string;
  as?: ElementType;
  trigger?: ScrambleTrigger;
  duration?: number;
  speed?: number;
  characters?: string;
  className?: string;
} & Omit<HTMLAttributes<HTMLElement>, "children">;

const DEFAULT_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_/";

export function ScrambleText({
  children,
  as: Component = "span",
  trigger = "hover",
  duration = 850,
  speed = 25,
  characters = DEFAULT_CHARACTERS,
  className,
  ...props
}: ScrambleTextProps) {
  const elementRef = useRef<HTMLElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  const displayText = useMotionValue(children);
  const isInView = useInView(elementRef, {
    once: true,
    amount: 0.4,
  });

  const shouldReduceMotion = useReducedMotion();

  const letters = Array.from(children);
  const characterPool = Array.from(characters);

  const shouldAnimate =
    trigger === "mount" ||
    (trigger === "inView" && isInView) ||
    ((trigger === "hover" || trigger === "focus") && isActive);

  useEffect(() => {
    if (!shouldAnimate) {
      return;
    }

    if (shouldReduceMotion || !children.length) {
      displayText.set(children);
      return;
    }

    let resolved = 0;

    const totalSteps = Math.max(1, Math.ceil(duration / speed));
    const revealPerStep = Math.max(1, Math.ceil(letters.length / totalSteps));

    const randomCharacter = () =>
      characterPool[Math.floor(Math.random() * characterPool.length)] ?? "X";

    const scramble = () => {
      return letters
        .map((character, index) => {
          if (/\s/.test(character) || index < resolved) {
            return character;
          }

          return randomCharacter();
        })
        .join("");
    };

    displayText.set(scramble());

    const interval = window.setInterval(() => {
      resolved = Math.min(letters.length, resolved + revealPerStep);

      if (resolved >= letters.length) {
        displayText.set(children);
        window.clearInterval(interval);
        return;
      }

      displayText.set(scramble());
    }, speed);

    return () => window.clearInterval(interval);
  }, [
    shouldAnimate,
    shouldReduceMotion,
    children,
    duration,
    speed,
    replayKey,
    displayText,
    letters.length,
    characterPool.length,
  ]);

  const replay = () => {
    if (trigger === "hover" || trigger === "focus") {
      setReplayKey((current) => current + 1);
    }
  };

  return (
    <Component
      ref={elementRef}
      className={className}
      aria-label={children}
      tabIndex={trigger === "focus" ? 0 : props.tabIndex}
      onMouseEnter={trigger === "hover" ? replay : props.onMouseEnter}
      onMouseLeave={trigger === "hover" ? () => setIsActive(false) : props.onMouseLeave}
      onFocus={
        trigger === "focus" || trigger === "hover"
          ? () => {
              setIsActive(true);
              replay();
            }
          : props.onFocus
      }
      onBlur={
        trigger === "focus" || trigger === "hover"
          ? () => setIsActive(false)
          : props.onBlur
      }
      {...props}
    >
      <motion.span aria-hidden="true">
        {displayText}
      </motion.span>
    </Component>
  );
}
