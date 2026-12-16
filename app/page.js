import { PublicHeader } from "@/components/site-header";
import { Faq, Features, FinalCta, Hero, HowItWorks, PrivacyPromise, SiteFooter, TickerStrip } from "@/components/landing/landing";

export default function LandingPage() {
  return (
    <>
      <PublicHeader />
      <main>
        <Hero />
        <TickerStrip />
        <Features />
        <HowItWorks />
        <PrivacyPromise />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
