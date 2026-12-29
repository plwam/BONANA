import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { privacy } from "@/lib/privacy";
import { buildPrivacyJsonLd, serializeJsonLd } from "@/lib/structured-data";
import { SITE_NAME } from "@/lib/seo";

const PRIVACY_DESCRIPTION =
  "BONANA ne stocke aucun vœu, n’utilise aucun cookie publicitaire et ne pose aucun traqueur. Découvrez comment vos vœux voyagent dans leur lien unique.";

export const metadata: Metadata = {
  title: "Confidentialité",
  description: PRIVACY_DESCRIPTION,
  alternates: { canonical: "/confidentialite" },
  openGraph: {
    title: "Confidentialité — BONANA",
    description: PRIVACY_DESCRIPTION,
    type: "website",
    url: "/confidentialite",
    siteName: SITE_NAME,
    locale: "fr_FR",
  },
  twitter: {
    card: "summary",
    title: "Confidentialité — BONANA",
    description: PRIVACY_DESCRIPTION,
  },
};

// Page dédiée à la transparence : les vœux voyagent dans le lien, pas sur nos serveurs.
export default function ConfidentialitePage() {
  return (
    <div className="bn">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildPrivacyJsonLd()) }}
      />
      <a className="bn-skip" href="#contenu">
        Aller au contenu
      </a>
      <div className="bn-legal">
        <header className="bn-legal-top">
          <div className="bn-wrap bn-legal-top-inner">
            <Logo href="/" />
            <div className="bn-legal-top-actions">
              <ThemeToggle />
              <Link href="/" className="bn-btn bn-btn--ghost bn-btn--sm">
                <ArrowLeft size={15} aria-hidden="true" />
                Retour à la maison
              </Link>
            </div>
          </div>
        </header>

        <main id="contenu" className="bn-wrap bn-legal-main">
          <div className="bn-legal-head">
            <nav className="bn-legal-breadcrumb" aria-label="Fil d’Ariane">
              <Link href="/">Accueil</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Confidentialité</span>
            </nav>
            <p className="bn-eyebrow">{privacy.eyebrow}</p>
            <h1>
              {privacy.title} <em>{privacy.titleItalic}</em>
            </h1>
            <p className="bn-legal-updated">{privacy.updated}</p>
            <p className="bn-legal-intro">{privacy.intro}</p>
          </div>

          <div className="bn-legal-layout">
            <nav className="bn-legal-toc" aria-label="Sommaire de la page">
              <span>Sommaire</span>
              <ol>
                {privacy.sections.map((section, index) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>
                      <i aria-hidden="true">{String(index + 1).padStart(2, "0")}</i>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <article className="bn-legal-content">
              {privacy.sections.map((section, index) => (
                <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
                  <span className="bn-legal-num" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 id={`${section.id}-title`}>{section.title}</h2>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {section.items ? (
                    <ul>
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}

            </article>
          </div>
        </main>

        <footer className="bn-legal-foot">
          <div className="bn-wrap bn-legal-foot-inner">
            <span>BONANA — Le luxe d’un mot juste</span>
            <Link href="/#composer">Composer un vœu</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
