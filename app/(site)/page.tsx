import { HeroSection } from "@/components/sections/hero/hero-section";
import { IntroSection } from "@/components/sections/intro-section";
import { LatestDropsSection } from "@/components/sections/latest-drops-section";
import { TextScrollSection } from "@/components/sections/text-scroll-section";
import { HighlightsSection } from "@/components/sections/highlights-section";

export default function HomePage() {
  return (
    <div id="top">
      <HeroSection />
      <IntroSection />
      <LatestDropsSection />
      <TextScrollSection />
      <HighlightsSection />
    </div>
  );
}