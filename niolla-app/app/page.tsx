import ParticleSystem from "@/components/ParticleSystem";
import GSAPScrollAnimations from "@/components/GSAPScrollAnimations";
import Cursor from "@/components/Cursor";
import Preloader from "@/components/Preloader";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustBar from "@/components/TrustBar";
import Services from "@/components/Services";
import Stats from "@/components/Stats";
import Portfolio from "@/components/Portfolio";
import Process from "@/components/Process";
import Testimonials from "@/components/Testimonials";
import About from "@/components/About";
import TechStack from "@/components/TechStack";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import WhatsAppFab from "@/components/WhatsAppFab";

export default function Home() {
  return (
    <>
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
        <Services />
        <Stats />
        <Portfolio />
        <Process />
        <Testimonials />
        <About />
        <TechStack />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}
