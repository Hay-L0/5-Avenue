"use client";

import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type HTMLAttributes,
  type MouseEvent,
  type FocusEvent,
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

const DEFAULT_CHARACTERS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_/";

export function ScrambleText({
  children,
  as: Component = "span",
  trigger = "hover",
  duration = 650,
  speed = 28,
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

  const shouldAnimate =
    trigger === "mount" ||
    (trigger === "inView" && isInView) ||
    ((trigger === "hover" || trigger === "focus") && isActive);

  useEffect(() => {
    if (!shouldAnimate) {
      displayText.set(children);
      return;
    }

    if (shouldReduceMotion || !children.length) {
      displayText.set(children);
      return;
    }

    const letters = Array.from(children);
    const characterPool = Array.from(characters);

    let resolved = 0;

    const totalSteps = Math.max(1, Math.ceil(duration / speed));
    const revealPerStep = Math.max(
      1,
      Math.ceil(letters.length / totalSteps),
    );

    const randomCharacter = () =>
      characterPool[
        Math.floor(Math.random() * characterPool.length)
      ] ?? "X";

    const scramble = () =>
      letters
        .map((character, index) => {
          if (/\s/.test(character) || index < resolved) {
            return character;
          }

          return randomCharacter();
        })
        .join("");

    displayText.set(scramble());

    const interval = window.setInterval(() => {
      resolved = Math.min(
        letters.length,
        resolved + revealPerStep,
      );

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
    characters,
    displayText,
  ]);

  const replay = () => {
    setIsActive(true);
    setReplayKey((current) => current + 1);
  };

  const handleMouseEnter = (event: MouseEvent<HTMLElement>) => {
    props.onMouseEnter?.(event);

    if (trigger === "hover") {
      replay();
    }
  };

  const handleMouseLeave = (event: MouseEvent<HTMLElement>) => {
    props.onMouseLeave?.(event);

    if (trigger === "hover") {
      setIsActive(false);
    }
  };

  const handleFocus = (event: FocusEvent<HTMLElement>) => {
    props.onFocus?.(event);

    if (trigger === "focus" || trigger === "hover") {
      replay();
    }
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    props.onBlur?.(event);

    if (trigger === "focus" || trigger === "hover") {
      setIsActive(false);
    }
  };

  return (
    <Component
      {...props}
      ref={elementRef}
      className={className}
      aria-label={children}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <motion.span aria-hidden="true">
        {displayText}
      </motion.span>
    </Component>
  );
}