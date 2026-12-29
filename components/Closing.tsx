import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import { closing } from "@/lib/closing";

// Dernier appel à l'action : pleine largeur, image crépusculaire et typographie
// Bodoni en très grand format.
export default function Closing() {
  return (
    <section className="bn-closing" aria-labelledby="closing-title">
      <Image
        src={closing.image.src}
        alt={closing.image.alt}
        fill
        sizes="100vw"
        className="bn-closing-bg"
      />
      <div className="bn-closing-veil" aria-hidden="true" />
      <div className="bn-closing-inner bn-wrap">
        <Reveal className="bn-closing-copy">
          <p className="bn-eyebrow bn-eyebrow--gold">{closing.eyebrow}</p>
          <h2 className="bn-closing-title" id="closing-title">
            {closing.titleLines.map((line, index) => (
              <span key={line} className={index >= 2 ? "is-ital" : undefined}>
                {line}
              </span>
            ))}
          </h2>
          <p className="bn-closing-text">{closing.text}</p>
          <div className="bn-closing-actions">
            <a href={closing.cta.href} className="bn-btn bn-btn--light">
              {closing.cta.label}
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <a href={closing.secondary.href} className="bn-btn bn-btn--ghost">
              {closing.secondary.label}
            </a>
          </div>
        </Reveal>

        <div className="bn-closing-seal" aria-hidden="true">
          <span className="bn-closing-seal-ring" />
          <strong>B</strong>
          <small>Maison de vœux</small>
          <em>Depuis 2026</em>
        </div>
      </div>
    </section>
  );
}
