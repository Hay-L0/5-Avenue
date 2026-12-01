
import { HeroSection } from "@/components/sections/hero/hero-section";
import { IntroSection } from "@/components/sections/intro-section";
import { HighlightsSection } from "@/components/sections/highlights-section";
import { TextScrollSection } from "@/components/sections/text-scroll-section";
import { Footer } from "@/components/layout/footer";

export default function HomePage() {
  return (
    <main id="top">
      <HeroSection />
      <IntroSection />
      <TextScrollSection />
      <HighlightsSection />
      <Footer />
    </main>
  );
}
