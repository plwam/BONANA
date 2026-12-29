import Image from "next/image";
import Reveal from "@/components/Reveal";
import { gallery } from "@/lib/gallery";

// Galerie « Signatures » : mosaïque éditoriale en quatre colonnes, légendes
// toujours lisibles sur un dégradé en bas de chaque visuel.
export default function Gallery() {
  return (
    <section className="bn-section bn-gallery" id="signatures" aria-labelledby="gallery-title">
      <div className="bn-wrap">
        <div className="bn-section-head">
          <p className="bn-eyebrow">{gallery.eyebrow}</p>
          <h2 className="bn-title" id="gallery-title">
            {gallery.title.replace(" avant les mots.", "")}{" "}
            <span className="ital">avant les mots.</span>
          </h2>
          <p className="bn-section-intro">{gallery.intro}</p>
        </div>

        <Reveal>
          <div className="bn-gallery-grid">
            {gallery.items.map((item, index) => (
              <figure key={item.title} className={`bn-gallery-item bn-gallery-item--${index + 1}`}>
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes={
                    index === 0
                      ? "(min-width: 900px) 48vw, 100vw"
                      : "(min-width: 900px) 24vw, (min-width: 600px) 50vw, 100vw"
                  }
                />
                <figcaption>
                  <span className="bn-gallery-cat">{item.category}</span>
                  <strong>{item.title}</strong>
                  <p>{item.text}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
