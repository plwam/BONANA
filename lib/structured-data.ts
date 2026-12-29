import { faq } from "./faq.ts";
import { ritual } from "./ritual.ts";
import { SITE_DESCRIPTION, SITE_NAME, SITE_SHORT_DESCRIPTION, SITE_URL } from "./seo.ts";

// Données structurées JSON-LD de la page d'accueil : site, organisation,
// application web et questions fréquentes.
export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    alternateName: "BONANA — Maison de vœux",
    description: SITE_DESCRIPTION,
    inLanguage: "fr-FR",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/icons/icon-512.png`,
      width: 512,
      height: 512,
    },
  };
}

export function webApplicationJsonLd() {
  return {
    "@type": "WebApplication",
    "@id": `${SITE_URL}/#application`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web",
    browserRequirements: "Navigateur moderne avec JavaScript pour composer un vœu",
    description: SITE_SHORT_DESCRIPTION,
    inLanguage: "fr-FR",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    featureList: [
      "Huit liens du cœur : crush, amour, famille, ami, best friend, collègue, fratrie, soi-même",
      "Quatre écrins éditoriaux : Ivoire, Minuit, Rouge, Aurore",
      "Envoi par lien unique, WhatsApp ou e-mail",
      "Signature ou anonymat au choix",
      "Aucun compte, aucune base de données",
    ],
  };
}

export function faqJsonLd() {
  return {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    mainEntity: faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function howToJsonLd() {
  return {
    "@type": "HowTo",
    "@id": `${SITE_URL}/#rituel`,
    name: "Composer un vœu BONANA en quatre gestes",
    description: ritual.intro,
    totalTime: "PT2M",
    inLanguage: "fr-FR",
    step: ritual.steps.map((item, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: item.title,
      text: item.text,
      url: `${SITE_URL}/#composer`,
    })),
  };
}

/** Graphe complet injecté dans la page d'accueil. */
export function buildHomeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteJsonLd(),
      organizationJsonLd(),
      webApplicationJsonLd(),
      howToJsonLd(),
      faqJsonLd(),
    ],
  };
}

/** Fil d’Ariane réutilisable (accueil → page courante). */
export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "/" : item.path}`,
    })),
  };
}

/** Graphe de la page confidentialité : page légale + fil d’Ariane. */
export function buildPrivacyJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/confidentialite#page`,
        url: `${SITE_URL}/confidentialite`,
        name: "Politique de confidentialité — BONANA",
        description:
          "Comment BONANA protège vos vœux : aucun stockage serveur, aucun traceur, un envoi anonyme sans coordonnées de l’expéditeur.",
        inLanguage: "fr-FR",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
      },
      breadcrumbJsonLd([
        { name: "Accueil", path: "/" },
        { name: "Confidentialité", path: "/confidentialite" },
      ]),
    ],
  };
}

/** Sérialise un JSON-LD en neutralisant les chevrons pour éviter toute fermeture de balise. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
