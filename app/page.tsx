
import { HeroSection } from "@/components/sections/hero/hero-section";
import { IntroSection } from "@/components/sections/intro-section";
import { HighlightsSection } from "@/components/sections/highlights-section";
import { TextScrollSection } from "@/components/sections/text-scroll-section";
import { HorizontalJourney } from "@/components/layout/horizontal-journey";
import { Footer } from "@/components/layout/footer";

export default function HomePage() {
  return (
    <main id="top">
      <HorizontalJourney>
        <div id="home">
          <HeroSection />
        </div>

        <div id="about">
          <IntroSection />
        </div>

        <div id="brand-statement">
          <TextScrollSection />
        </div>

        <div id="highlights">
          <HighlightsSection />
        </div>

        <div id="footer">
          <Footer />
        </div>
      </HorizontalJourney>
    </main>
  );
}
