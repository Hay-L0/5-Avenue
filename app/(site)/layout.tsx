
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ScrollProgressRail } from "@/components/motion/scroll-progress-rail";
import { SectionRevealStage } from "@/components/motion/section-reveal-stage";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      <ScrollProgressRail />
      <main>{children}</main>
      <SectionRevealStage
        variant="curtain-vertical"
        shutterColor="#FFFFFF"
        accentColor="#FFD400"
      >
        <Footer />
      </SectionRevealStage>
    </>
  );
}
