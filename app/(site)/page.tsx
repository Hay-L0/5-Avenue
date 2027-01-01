import { HeroSection } from "@/components/sections/hero/hero-section";
import { IntroSection } from "@/components/sections/intro-section";
import { LatestDropsSection } from "@/components/sections/latest-drops-section";
import { TextScrollSection } from "@/components/sections/text-scroll-section";
import { HighlightsSection } from "@/components/sections/highlights-section";
import { SectionRevealStage } from "@/components/motion/section-reveal-stage";

export default function HomePage() {
  return (
    <div id="top">
      <HeroSection />

      <SectionRevealStage variant="curtain" shutterColor="#FFFFFF" accentColor="#FFD400">
        <IntroSection />
      </SectionRevealStage>

      <SectionRevealStage variant="iris" shutterColor="#101010" accentColor="#FFD400">
        <LatestDropsSection />
      </SectionRevealStage>

      <SectionRevealStage variant="blinds" shutterColor="#101010" accentColor="#FFD400">
        <TextScrollSection />
      </SectionRevealStage>

      <SectionRevealStage variant="lens-wipe" shutterColor="#101010" accentColor="#FFD400">
        <HighlightsSection />
      </SectionRevealStage>
    </div>
  );
}