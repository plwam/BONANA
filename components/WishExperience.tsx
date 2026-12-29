import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import WishActions from "@/components/WishActions";
import { editionCssVars, getEdition } from "@/lib/editions";
import { getRelation } from "@/lib/relations";
import {
  formatWishDate,
  senderLabel,
  type DecodedWish,
} from "@/lib/wish";

// La page que découvre le destinataire : une lettre mise en scène dans l'écrin
// choisi, suivie d'une invitation explicite à souhaiter à quelqu'un d'autre.
export default function WishExperience({ wish }: { wish: DecodedWish }) {
  const edition = getEdition(wish.edition);
  const relation = getRelation(wish.relation);
  const date = formatWishDate(wish.date);
  const signature = senderLabel({ sender: wish.sender, anonymous: wish.anonymous });
  const greeting = wish.recipient
    ? `Pour ${wish.recipient},`
    : wish.relation === "moi"
      ? "À moi-même,"
      : `${relation.dative},`;

  return (
    <main
      className="wx"
      data-mode={edition.mode}
      data-edition={edition.id}
      style={editionCssVars(edition) as CSSProperties}
    >
      <div className="wx-atmosphere" aria-hidden="true" />

      <header className="wx-top">
        <Link href="/" className="wx-brand" aria-label="BONANA — accueil">
          <span className="wx-brand-seal" aria-hidden="true">
            B
          </span>
          <span className="wx-brand-text">
            <strong>BONANA</strong>
            <small>Maison de vœux</small>
          </span>
        </Link>
        <div className="wx-top-tags">
          {wish.isPublic ? <span className="wx-public-tag">Vœu collectif</span> : null}
          <span className="wx-edition-tag">
            Écrin {edition.name} <i aria-hidden="true">·</i> {edition.number}
          </span>
        </div>
      </header>

      <div className="wx-wrap">
        <article className="wx-letter" aria-labelledby="wish-message">
          <div className="wx-letter-head">
            <p className="wx-eyebrow">
              <Sparkles size={13} aria-hidden="true" />
              {relation.eyebrow} — {relation.chip}
            </p>
            <p className="wx-greeting">{greeting}</p>
          </div>

          <blockquote className="wx-message" id="wish-message">
            <span className="wx-quote-mark" aria-hidden="true">
              “
            </span>
            <p>{wish.message}</p>
          </blockquote>

          <div className="wx-sign">
            <div className="wx-sign-name">
              <span>Signé</span>
              <strong>{signature}</strong>
            </div>
            {date ? (
              <time className="wx-date" dateTime={wish.date ?? undefined}>
                {date}
              </time>
            ) : null}
          </div>

          <p className="wx-relnote">{relation.tagline}</p>
        </article>

        <aside className="wx-visual" aria-label={`Écrin ${edition.name}`}>
          <figure>
            <div className="wx-photo">
              <Image
                src={edition.image.src}
                alt={edition.image.alt}
                fill
                priority
                sizes="(min-width: 960px) 42vw, 100vw"
              />
            </div>
            <figcaption>
              <span>{edition.kicker}</span>
              <strong>{edition.caption}</strong>
            </figcaption>
          </figure>
          <div className="wx-seal" aria-hidden="true">
            <span>
              <strong>B</strong>
              <small>{edition.name}</small>
              <em>{edition.number}</em>
            </span>
          </div>
        </aside>
      </div>

      <section className="wx-turn" aria-labelledby="wx-turn-title">
        <div className="wx-turn-inner">
          <div className="wx-turn-copy">
            <p className="wx-turn-kicker">À votre tour</p>
            <h2 id="wx-turn-title">
              Un vœu, <em>ça se transmet.</em>
            </h2>
            <p>
              {wish.isPublic
                ? "Ce vœu est collectif : partagez-le dans votre groupe, chaque membre peut l’ouvrir. Prenez aussi trente secondes pour en offrir un à quelqu’un qui compte."
                : "Vous venez de recevoir quelques mots qui comptent. Prenez trente secondes pour en offrir à quelqu’un qui, vous le savez, en a besoin aujourd’hui."}
            </p>
          </div>
          <div className="wx-turn-panel">
            <Link
              href={`/?ref=voeu&edition=${wish.edition}#composer`}
              className="wx-btn wx-btn--accent wx-btn--lg"
            >
              Souhaiter à quelqu’un d’autre à mon tour
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <WishActions />
            <p className="wx-turn-note">
              <span aria-hidden="true">✦</span>
              Vous pouvez aussi garder ce lien précieusement : il ne s’efface jamais.
            </p>
          </div>
        </div>
      </section>

      <footer className="wx-foot">
        <p>
          Écrit avec <strong>BONANA</strong> — le luxe d’un mot juste.
        </p>
        <Link href="/#editions" className="wx-foot-link">
          Découvrir les écrins
          <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </footer>
    </main>
  );
}
