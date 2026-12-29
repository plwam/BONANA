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
import { isEmailConfigured } from "@/lib/send-email";
import { isWhatsAppConfigured } from "@/lib/send-whatsapp";
import { buildHomeJsonLd, serializeJsonLd } from "@/lib/structured-data";
import { todayIso } from "@/lib/wish";

interface HomeProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = parseHomeParams(await searchParams);
  const delivery = { whatsapp: isWhatsAppConfigured(), email: isEmailConfigured() };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildHomeJsonLd()) }}
      />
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
            delivery={delivery}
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
