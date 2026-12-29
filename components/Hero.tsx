import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Header from "@/components/Header";
import { hero } from "@/lib/hero";

// Ouverture façon couverture de magazine : typographie Bodoni, portrait éditorial,
// sceau de cire et carte « polaroid » en surimpression.
export default function Hero() {
  return (
    <section className="bn-hero" id="top" aria-labelledby="hero-title">
      <Header />
      <div className="bn-hero-inner bn-wrap">
        <div className="bn-hero-copy">
          <p className="bn-hero-eyebrow">{hero.eyebrow}</p>
          <h1 className="bn-hero-title" id="hero-title">
            <span className="bn-hero-line">{hero.titleLead}</span>
            <span className="bn-hero-line bn-hero-line--ital">{hero.titleItalic}</span>
          </h1>
          <p className="bn-hero-lead">{hero.copy}</p>
          <div className="bn-hero-actions">
            {hero.actions.map((action) => (
              <a
                key={action.href}
                href={action.href}
                className={`bn-btn ${action.variant === "primary" ? "bn-btn--light" : "bn-btn--ghost"}`}
              >
                {action.label}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            ))}
          </div>
          <ul className="bn-hero-notes" aria-label="Les engagements BONANA">
            {hero.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>

        <div className="bn-hero-visual">
          <div className="bn-hero-seal" aria-hidden="true">
            <span>
              <strong>B</strong>
              <small>Depuis 2026</small>
            </span>
          </div>
          <figure className="bn-hero-frame">
            <Image
              src={hero.image.src}
              alt={hero.image.alt}
              fill
              priority
              sizes="(min-width: 1080px) 40vw, (min-width: 600px) 80vw, 100vw"
            />
            <div className="bn-hero-coverline" aria-hidden="true">
              <span>{hero.badgeTop}</span>
              <span>N° 01 — 2027</span>
            </div>
            <figcaption className="bn-hero-caption">
              {hero.coverCaption}
              <span>Édition 2027</span>
            </figcaption>
          </figure>
          <div className="bn-hero-card">
            <div className="bn-hero-card-img" aria-hidden="true">
              <Image src={hero.card.src} alt="" fill sizes="62px" />
            </div>
            <div>
              <span>{hero.card.label}</span>
              <strong>{hero.card.value}</strong>
            </div>
          </div>
        </div>
      </div>
      <div className="bn-hero-foot bn-wrap" aria-hidden="true">
        <span>01 — Édition 2027</span>
        <span>
          Faites défiler
          <ArrowDown size={13} />
        </span>
      </div>
    </section>
  );
}
