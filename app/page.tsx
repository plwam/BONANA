import Closing from "@/components/Closing";
import Editions from "@/components/Editions";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Gallery from "@/components/Gallery";
import Hero from "@/components/Hero";
import Manifesto from "@/components/Manifesto";
import Marquee from "@/components/Marquee";
import Pointer from "@/components/Pointer";
import QuoteLibrary from "@/components/QuoteLibrary";
import Ritual from "@/components/Ritual";
import Testimonials from "@/components/Testimonials";

export default function Home() {
  return (
    <>
      <Pointer />
      <div className="bn">
        <a className="bn-skip" href="#contenu">
          Aller au contenu
        </a>
        <main id="contenu">
          <Hero />
          <Marquee />
          <Manifesto />
          <Editions />
          <Ritual />
          <QuoteLibrary />
          <section id="composer" className="bn-section" aria-label="Composer mon vœu" />
          <Gallery />
          <Testimonials />
          <Faq />
          <Closing />
        </main>
        <Footer />
      </div>
    </>
  );
}
