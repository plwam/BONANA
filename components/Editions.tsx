import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Eye } from "lucide-react";
import EditionPicker from "@/components/EditionPicker";
import Reveal from "@/components/Reveal";
import { editions } from "@/lib/editions";
import { sampleWishPath } from "@/lib/samples";

// Les quatre écrins : cartes éditoriales en deux colonnes décalées, avec aperçu
// des couleurs et bouton qui pré-remplit le composeur.
export default function Editions() {
  return (
    <section className="bn-section bn-editions" id="editions" aria-labelledby="editions-title">
      <div className="bn-wrap">
        <div className="bn-section-head">
          <p className="bn-eyebrow">Les écrins</p>
          <h2 className="bn-title" id="editions-title">
            Quatre écrins, <span className="ital">une même émotion.</span>
          </h2>
          <p className="bn-section-intro">
            Chaque vœu s’habille selon la personne et le moment. Choisissez la lumière qui
            lui ressemble : le message, lui, reste le vôtre.
          </p>
        </div>

        <div className="bn-editions-grid">
          {editions.map((edition, index) => (
            <Reveal
              key={edition.id}
              delay={(index % 2) * 110}
              className={`bn-edition-card${index % 2 === 1 ? " bn-edition-card--offset" : ""}`}
            >
              <article>
                <figure className="bn-edition-photo">
                  <Image
                    src={edition.image.src}
                    alt={edition.image.alt}
                    fill
                    sizes="(min-width: 900px) 46vw, 100vw"
                  />
                  <span className="bn-edition-number" aria-hidden="true">
                    {edition.number}
                  </span>
                  <figcaption>{edition.caption}</figcaption>
                </figure>
                <div className="bn-edition-body">
                  <div className="bn-edition-meta">
                    <span>{edition.kicker}</span>
                    <span>{edition.mode === "clair" ? "Écrin clair" : "Écrin nocturne"}</span>
                  </div>
                  <h3 className="bn-edition-name">{edition.name}</h3>
                  <p className="bn-edition-text">{edition.description}</p>
                  <div className="bn-edition-foot">
                    <span className="bn-swatches" aria-hidden="true">
                      <i style={{ background: edition.palette.background }} />
                      <i style={{ background: edition.palette.accent }} />
                      <i style={{ background: edition.palette.ink }} />
                    </span>
                    <div className="bn-edition-actions">
                      <Link
                        href={sampleWishPath(edition.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bn-edition-sample"
                      >
                        <Eye size={14} aria-hidden="true" />
                        Voir un exemple
                      </Link>
                      <EditionPicker edition={edition.id} />
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="bn-editions-note">
          <span className="bn-editions-note-label">Un doute ?</span>
          <p>Tous les écrins sont inclus, modifiables à l’infini et sans supplément.</p>
          <a href="#composer" className="bn-textlink">
            Composer mon vœu
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
