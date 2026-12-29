import { ArrowUpRight, Star } from "lucide-react";
import Reveal from "@/components/Reveal";
import { testimonials } from "@/lib/testimonials";

// « Les mots reçus » : une citation vedette sur fond encre, six cartes ivoire
// et une invitation à composer son propre vœu.
export default function Testimonials() {
  const [featured, ...rest] = testimonials.items;

  return (
    <section className="bn-section bn-testimonials" id="avis" aria-labelledby="avis-title">
      <div className="bn-wrap">
        <div className="bn-section-head">
          <p className="bn-eyebrow">{testimonials.eyebrow}</p>
          <h2 className="bn-title" id="avis-title">
            Ils ont osé. <span className="ital">On leur a répondu par un sourire.</span>
          </h2>
          <p className="bn-section-intro">{testimonials.intro}</p>
        </div>

        <div className="bn-testi-grid">
          <Reveal className="bn-testi-featured">
            <figure>
              <div className="bn-testi-stars" aria-label={`Note : ${featured.rating} sur 5`}>
                {Array.from({ length: featured.rating }).map((_, index) => (
                  <Star key={index} size={14} fill="currentColor" aria-hidden="true" />
                ))}
              </div>
              <blockquote>
                <p>« {featured.quote} »</p>
              </blockquote>
              <figcaption>
                <strong>{featured.author}</strong>
                <span>{featured.context}</span>
                <em>Écrin {featured.edition}</em>
              </figcaption>
            </figure>
          </Reveal>

          {rest.map((item, index) => (
            <Reveal key={item.author} delay={index * 55} className="bn-testi-card">
              <figure>
                <div className="bn-testi-stars" aria-label={`Note : ${item.rating} sur 5`}>
                  {Array.from({ length: item.rating }).map((_, starIndex) => (
                    <Star key={starIndex} size={12} fill="currentColor" aria-hidden="true" />
                  ))}
                </div>
                <blockquote>
                  <p>« {item.quote} »</p>
                </blockquote>
                <figcaption>
                  <div>
                    <strong>{item.author}</strong>
                    <span>{item.context}</span>
                  </div>
                  <em>{item.edition}</em>
                </figcaption>
              </figure>
            </Reveal>
          ))}

          <Reveal delay={120} className="bn-testi-cta">
            <p className="bn-testi-cta-kicker">À votre tour</p>
            <h3>
              Un mot juste, <em>c’est vous qui l’écrivez.</em>
            </h3>
            <p>Trois lignes suffisent. Choisissez un écrin, on s’occupe de la mise en scène.</p>
            <a href="#composer" className="bn-btn bn-btn--light bn-btn--sm">
              Composer mon vœu
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
