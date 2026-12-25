import ParticleSystem from "@/components/ParticleSystem";
import GSAPScrollAnimations from "@/components/GSAPScrollAnimations";
import Cursor from "@/components/Cursor";
import Preloader from "@/components/Preloader";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustBar from "@/components/TrustBar";
import Industries from "@/components/Industries";
import Showcase from "@/components/Showcase";
import MdmDemo from "@/components/MdmDemo";
import Launches from "@/components/Launches";
import BuiltToLast from "@/components/BuiltToLast";
import Stats from "@/components/Stats";
import Portfolio from "@/components/Portfolio";
import Process from "@/components/Process";
import Testimonials from "@/components/Testimonials";
import About from "@/components/About";
import TechStack from "@/components/TechStack";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import WhatsAppFab from "@/components/WhatsAppFab";
import RobotGuide from "@/components/RobotGuide";
import ButtonFX from "@/components/ButtonFX";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://www.niolla.tech/#website",
      name: "NIOLLA",
      url: "https://www.niolla.tech/",
      publisher: { "@id": "https://www.niolla.tech/#organization" },
    },
    {
      "@type": "Organization",
      "@id": "https://www.niolla.tech/#organization",
      name: "NIOLLA",
      alternateName: "NIOLLA PVT LTD",
      url: "https://www.niolla.tech/",
      logo: "https://www.niolla.tech/logo.png",
      sameAs: [
        "https://www.facebook.com/niolla.srilanka",
        "https://www.instagram.com/niollapvtltd",
      ],
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Global particle canvas — z-index: 0, behind all content.
          Visible through transparent sections (hero, services, stats, portfolio).
          Covered by sections with solid backgrounds (trust bar, cards, etc.).
          Covered by the preloader (z-index: 99999) during loading. */}
      <ParticleSystem />
      <GSAPScrollAnimations />

      <Preloader />
      <Cursor />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <TrustBar />
        <Stats />
        <Portfolio />
        <Industries />
        <Showcase />
        <MdmDemo />
        <Process />
        <Launches />
        <BuiltToLast />
        <Testimonials />
        <About />
        <TechStack />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFab />
      <RobotGuide />
      <ButtonFX />
    </>
  );
}
