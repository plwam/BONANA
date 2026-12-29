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
import WishComposer from "@/components/WishComposer";
import { parseHomeParams } from "@/lib/home-params";
import { todayIso } from "@/lib/wish";

interface HomeProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = parseHomeParams(await searchParams);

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
          <WishComposer
            initialRelation={params.relation}
            initialEdition={params.edition}
            fromWish={params.fromWish}
            today={todayIso()}
          />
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
