import Image from "next/image";
import Reveal from "@/components/Reveal";
import { manifesto } from "@/lib/manifesto";

// « La maison » : manifeste éditorial, repères factuels et image polaroid.
export default function Manifesto() {
  return (
    <section className="bn-section bn-maison" id="maison" aria-labelledby="maison-title">
      <div className="bn-wrap bn-grid">
        <Reveal className="bn-maison-aside">
          <p className="bn-eyebrow">{manifesto.eyebrow}</p>
          <dl className="bn-maison-facts">
            {manifesto.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <div className="bn-maison-main">
          <Reveal>
            <h2 className="bn-maison-title" id="maison-title">
              Un mot juste vaut <em>tous les longs discours.</em>
            </h2>
          </Reveal>

          <div className="bn-maison-cols">
            <Reveal className="bn-maison-text">
              {manifesto.paragraphs.map((paragraph, index) => (
                <p key={paragraph} className={index === 0 ? "bn-maison-chapo" : undefined}>
                  {paragraph}
                </p>
              ))}
              <p className="bn-signature">{manifesto.signature}</p>
            </Reveal>

            <Reveal className="bn-maison-figure" delay={110}>
              <figure>
                <div className="bn-maison-photo">
                  <Image
                    src={manifesto.image.src}
                    alt={manifesto.image.alt}
                    fill
                    sizes="(min-width: 900px) 36vw, 100vw"
                  />
                </div>
                <figcaption>{manifesto.imageCaption}</figcaption>
              </figure>
            </Reveal>
          </div>

          <Reveal delay={80}>
            <ul className="bn-maison-tags" aria-label="Occasions et thèmes">
              {manifesto.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
