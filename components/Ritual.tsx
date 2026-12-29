import Image from "next/image";
import Reveal from "@/components/Reveal";
import { ritual } from "@/lib/ritual";

// Le rituel : quatre étapes numérotées, une image café complice en regard.
export default function Ritual() {
  return (
    <section className="bn-section bn-ritual" id="rituel" aria-labelledby="rituel-title">
      <div className="bn-wrap">
        <div className="bn-section-head">
          <p className="bn-eyebrow">{ritual.eyebrow}</p>
          <h2 className="bn-title" id="rituel-title">
            Quatre gestes, <span className="ital">un vœu inoubliable.</span>
          </h2>
          <p className="bn-section-intro">{ritual.intro}</p>
        </div>

        <div className="bn-ritual-layout">
          <Reveal className="bn-ritual-figure">
            <figure>
              <Image
                src={ritual.image.src}
                alt={ritual.image.alt}
                fill
                sizes="(min-width: 900px) 38vw, 100vw"
              />
              <figcaption>
                <span>{ritual.imageLabel}</span>
                <strong>Le vœu se prépare comme un bon café.</strong>
              </figcaption>
            </figure>
          </Reveal>

          <div className="bn-ritual-content">
            <Reveal>
              <ol className="bn-ritual-steps">
                {ritual.steps.map((step) => (
                  <li key={step.index} className="bn-ritual-step">
                    <span className="bn-ritual-index" aria-hidden="true">
                      {step.index}
                    </span>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
            <Reveal delay={120}>
              <p className="bn-ritual-note">
                <span aria-hidden="true">✦</span>
                {ritual.note}
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
