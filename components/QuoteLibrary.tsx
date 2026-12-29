"use client";

// Bibliothèque de citations : onglets par ton, citation vedette, grille de
// citations à copier en un clic pour les glisser dans un vœu ou un message.
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight, Check, Copy, Feather, Shuffle } from "lucide-react";
import Reveal from "@/components/Reveal";
import { copyToClipboard } from "@/lib/clipboard";
import { requestMessageFill } from "@/lib/events";
import { getQuotesByTone, pickRandomQuote, quoteTones } from "@/lib/quotes";
import type { ToneId } from "@/lib/wish";

export default function QuoteLibrary() {
  const [tone, setTone] = useState<ToneId>("amour");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const activeTone = quoteTones.find((item) => item.id === tone) ?? quoteTones[0];
  const list = getQuotesByTone(tone);
  const featured = list.find((quote) => quote.id === featuredId) ?? list[0];
  const featuredPosition = list.findIndex((quote) => quote.id === featured.id) + 1;
  const rest = list.filter((quote) => quote.id !== featured.id);

  function handleShuffle() {
    setFeaturedId(pickRandomQuote(tone, featured.id).id);
  }

  async function handleCopy(id: string, text: string, author: string) {
    const ok = await copyToClipboard(`« ${text} » — ${author}`);
    if (!ok) return;
    setCopiedId(id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedId(null), 2200);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const offset = event.key === "ArrowRight" ? 1 : quoteTones.length - 1;
    const next = quoteTones[(index + offset) % quoteTones.length];
    setTone(next.id);
    document.getElementById(`quote-tab-${next.id}`)?.focus();
  }

  return (
    <section className="bn-quotes" id="mots-justes" aria-labelledby="quotes-title">
      <div className="bn-wrap bn-quotes-inner">
        <div className="bn-quotes-head">
          <Reveal>
            <p className="bn-eyebrow">Le dictionnaire des mots justes</p>
            <h2 className="bn-title" id="quotes-title">
              Des phrases à offrir, <span className="ital">à copier, à s’approprier.</span>
            </h2>
            <p className="bn-quotes-intro">
              Quarante citations d’amour, d’élan, d’amitié et de famille — signées BONANA ou
              empruntées aux belles plumes. Choisissez un ton, copiez, adaptez : le mot juste
              n’attend plus que vous.
            </p>
          </Reveal>
        </div>

        <Reveal delay={80}>
          <div className="bn-quote-tabs" role="tablist" aria-label="Choisir un ton de citation">
            {quoteTones.map((item, index) => {
              const active = item.id === tone;
              return (
                <button
                  key={item.id}
                  id={`quote-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="quote-panel"
                  tabIndex={active ? 0 : -1}
                  className={`bn-quote-tab${active ? " is-active" : ""}`}
                  onClick={() => setTone(item.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {item.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div
          id="quote-panel"
          role="tabpanel"
          aria-labelledby={`quote-tab-${tone}`}
          className="bn-quote-panel"
          key={tone}
        >
          <blockquote className="bn-quote-featured">
            <span className="bn-quote-mark" aria-hidden="true">
              “
            </span>
            <div className="bn-quote-featured-body">
              <p className="bn-quote-kicker">{activeTone.kicker}</p>
              <p className="bn-quote-featured-text">{featured.text}</p>
              <footer>
                <cite>{featured.author}</cite>
                <span>
                  {String(featuredPosition).padStart(2, "0")} / {String(list.length).padStart(2, "0")} ·{" "}
                  {activeTone.description}
                </span>
              </footer>
              <div className="bn-quote-featured-actions">
                <button
                  type="button"
                  className="bn-btn bn-btn--sm bn-btn--light bn-quote-copy-main"
                  onClick={() => handleCopy(featured.id, featured.text, featured.author)}
                >
                  {copiedId === featured.id ? (
                    <>
                      Citation copiée
                      <Check size={15} aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Copier la citation
                      <Copy size={15} aria-hidden="true" />
                    </>
                  )}
                </button>
                <a
                  href="#composer"
                  className="bn-btn bn-btn--sm bn-btn--ghost bn-quote-use-main"
                  onClick={() => requestMessageFill(featured.text)}
                >
                  Utiliser dans mon vœu
                  <Feather size={15} aria-hidden="true" />
                </a>
                {list.length > 1 ? (
                  <button
                    type="button"
                    className="bn-btn bn-btn--sm bn-btn--ghost bn-quote-shuffle"
                    onClick={handleShuffle}
                    aria-label="Afficher une autre citation au hasard"
                  >
                    Une autre
                    <Shuffle size={14} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
              <span className="bn-visually-hidden" role="status" aria-live="polite">
                {copiedId === featured.id ? "Citation copiée dans le presse-papiers." : ""}
              </span>
            </div>
          </blockquote>

          <ul className="bn-quote-grid">
            {rest.map((quote, index) => (
              <li key={quote.id} className="bn-quote-card">
                <span className="bn-quote-card-index" aria-hidden="true">
                  {String(index + 2).padStart(2, "0")}
                </span>
                <blockquote>
                  <p>{quote.text}</p>
                  <footer>
                    <cite>{quote.author}</cite>
                    <span className="bn-quote-card-actions">
                      <a
                        href="#composer"
                        className="bn-quote-card-copy bn-quote-card-use"
                        onClick={() => requestMessageFill(quote.text)}
                        aria-label={`Utiliser la citation de ${quote.author} dans mon vœu`}
                        title="Utiliser dans mon vœu"
                      >
                        <Feather size={12} aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        className="bn-quote-card-copy"
                        onClick={() => handleCopy(quote.id, quote.text, quote.author)}
                        aria-label={
                          copiedId === quote.id
                            ? "Citation copiée"
                            : `Copier la citation de ${quote.author}`
                        }
                      >
                        {copiedId === quote.id ? (
                          <>
                            <Check size={13} aria-hidden="true" /> Copié
                          </>
                        ) : (
                          <>
                            <Copy size={12} aria-hidden="true" /> Copier
                          </>
                        )}
                      </button>
                    </span>
                  </footer>
                </blockquote>
              </li>
            ))}
          </ul>
        </div>

        <div className="bn-quotes-foot">
          <p>
            Vous avez trouvé votre phrase ? <span>Glissez-la dans un écrin.</span>
          </p>
          <a href="#composer" className="bn-btn bn-btn--light bn-btn--sm">
            Écrire mon vœu
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
