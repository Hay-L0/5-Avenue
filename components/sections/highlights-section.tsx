import {
  IconComedy,
  IconDebate,
  IconGame,
  IconMic,
} from "@/components/icons";
import ExpandableBentoGrid from "../ui/expandable-bento-grid";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { ScrambleText } from "@/components/ui/scramble-text";
import { CultureOrbitStamp } from "@/components/svg/avenue-illustrations";
import { RiveObject } from "@/components/rive/rive-object";
import { BrandParticles } from "@/components/effects/BrandParticles";

const highlights = [
  {
    id: "debates",
    title: "Debates & Conversations",
    subtitle: "Different opinions. One campus.",
    description:
      "The conversations happening around campus deserve a platform. Explore discussions, contrasting opinions and the perspectives that make our community interesting.",
    icon: <IconDebate size={24} />,
    className: "bg-[#FFD400] text-[#101010] hover:bg-[#f0c900]",
    content: (
      <div className="space-y-5">
        <div className="border-t border-white/10 pt-5">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FFD400]">
            What to expect
          </p>
          <ul className="mt-4 space-y-3 text-sm text-white/70">
            <li>Campus opinions and student perspectives</li>
            <li>Interesting arguments and thought-provoking topics</li>
            <li>Conversations that get people talking</li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: "interviews",
    title: "Interviews",
    subtitle: "Meet the people behind the stories.",
    description:
      "Every student has a story, a perspective or something worth sharing. We bring those voices forward through conversations with interesting people across Bells University.",
    icon: <IconMic size={24} />,
    className: "bg-[#101010] text-white hover:bg-[#202020]",
    content: (
      <div className="space-y-5">
        <div className="border-t border-white/10 pt-5">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FFD400]">
            What to expect
          </p>
          <ul className="mt-4 space-y-3 text-sm text-white/70">
            <li>Student spotlights and personal stories</li>
            <li>Guest conversations and campus personalities</li>
            <li>Questions that go beyond the ordinary</li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: "games",
    title: "Games & Challenges",
    subtitle: "The campus is the playground.",
    description:
      "From spontaneous challenges to competitive games, this is where students get involved, have fun and create the moments everyone ends up talking about.",
    icon: <IconGame size={24} />,
    className: "bg-[#F4F4F0] text-[#101010] hover:bg-[#e9e9e3]",
    content: (
      <div className="space-y-5">
        <div className="border-t border-white/10 pt-5">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FFD400]">
            What to expect
          </p>
          <ul className="mt-4 space-y-3 text-sm text-white/70">
            <li>Interactive campus games</li>
            <li>Fun challenges and unexpected moments</li>
            <li>Student-versus-student competitions</li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: "comedy",
    title: "Comedy & Entertainment",
    subtitle: "Because campus life is never boring.",
    description:
      "The funny moments, unexpected situations and personalities that make university life memorable. A space for entertainment, humour and good energy.",
    icon: <IconComedy size={24} />,
    className: "bg-[#FFFFFF] text-[#101010] hover:bg-[#f4f4f0]",
    content: (
      <div className="space-y-5">
        <div className="border-t border-white/10 pt-5">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FFD400]">
            What to expect
          </p>
          <ul className="mt-4 space-y-3 text-sm text-white/70">
            <li>Comedy and relatable campus moments</li>
            <li>Entertaining student interactions</li>
            <li>Behind-the-scenes fun and spontaneous content</li>
          </ul>
        </div>
      </div>
    ),
  },
];

export function HighlightsSection() {
  return (
    <section
      id="shows"
      aria-labelledby="highlights-heading"
      className="relative overflow-hidden bg-white px-5 py-20 text-[#101010] sm:px-8 sm:py-28 lg:px-10"
    >
      <BrandParticles
        surface="light"
        density="medium"
        corners={["top-left", "top-right", "bottom-left", "bottom-right"]}
        intensity={0.8}
        seed={404}
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="mb-10 flex flex-col items-start justify-between gap-6 text-left sm:mb-14 sm:flex-row sm:items-end">
          <ScrollReveal variant="left">
            <div className="flex flex-col items-start">
              <div className="mb-4 flex items-center justify-start gap-3">
                <span className="h-[3px] w-8 bg-[#FFD400]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-black/50">
                  <ScrambleText trigger="inView" duration={500}>
                    What we do
                  </ScrambleText>
                </span>
              </div>

              <h2
                id="highlights-heading"
                className="max-w-2xl text-4xl font-black tracking-[-0.06em] sm:text-5xl lg:text-6xl"
              >
                More than content.
                <br />
                <span className="text-black/35">
                  It&apos;s campus culture.
                </span>
              </h2>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="right" delay={0.12}>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:gap-5">
              <p className="max-w-sm text-sm leading-7 text-black/55">
                Conversations, personalities, games and entertainment.
                There&apos;s always something happening on the Avenue.
              </p>
              <RiveObject
                src="/rive/culture-deck.riv"
                stateMachines="CultureState"
                label="Interactive 5th Avenue culture emblem"
                className="flex h-16 w-16 shrink-0 items-center justify-center sm:h-20 sm:w-20"
                available={false}
                fallback={<CultureOrbitStamp />}
              />
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal variant="scale" delay={0.12} duration={0.8}>
          <ExpandableBentoGrid items={highlights} />
        </ScrollReveal>
      </div>
    </section>
  );
}