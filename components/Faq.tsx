import { ArrowUpRight, Plus } from "lucide-react";
import Reveal from "@/components/Reveal";
import { faq } from "@/lib/faq";

// Questions fréquentes : accordéon natif <details> pour l'accessibilité et la
// légèreté, avec un premier élément ouvert par défaut.
export default function Faq() {
  return (
    <section className="bn-section bn-faq" id="faq" aria-labelledby="faq-title">
      <div className="bn-wrap bn-faq-layout">
        <Reveal className="bn-faq-intro">
          <p className="bn-eyebrow">{faq.eyebrow}</p>
          <h2 className="bn-title" id="faq-title">
            Tout ce qu’il faut savoir <span className="ital">avant d’envoyer.</span>
          </h2>
          <p>{faq.intro}</p>
          <div className="bn-faq-card">
            <span aria-hidden="true">B</span>
            <div>
              <strong>Une autre question ?</strong>
              <p>Le plus simple est encore d’essayer : rien n’est envoyé tant que vous n’avez pas cliqué.</p>
              <a href="#composer" className="bn-textlink">
                Ouvrir le composeur
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal delay={90} className="bn-faq-list">
          {faq.items.map((item, index) => (
            <details key={item.q} className="bn-faq-item" open={index === 0}>
              <summary>
                <span className="bn-faq-num" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="bn-faq-q">{item.q}</span>
                <span className="bn-faq-icon" aria-hidden="true">
                  <Plus size={18} />
                </span>
              </summary>
              <div className="bn-faq-a">
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
