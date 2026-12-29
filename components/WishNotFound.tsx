import Link from "next/link";
import { ArrowLeft, ArrowUpRight, HeartCrack } from "lucide-react";
import Logo from "@/components/Logo";

// Écran de repli lorsqu'un lien de vœu est incomplet, tronqué ou corrompu.
export default function WishNotFound() {
  return (
    <main className="bn bn-wish-missing">
      <header className="bn-wish-missing-top">
        <Logo href="/" />
      </header>
      <div className="bn-wish-missing-card">
        <span className="bn-wish-missing-icon" aria-hidden="true">
          <HeartCrack size={26} />
        </span>
        <p className="bn-eyebrow">Lien incomplet</p>
        <h1>
          Ce vœu s’est <em>envolé.</em>
        </h1>
        <p>
          Le lien que vous avez ouvert est incomplet ou a été tronqué en chemin. Demandez à votre
          expéditeur de vous le renvoyer en entier — ou, tant que vous êtes là, offrez-vous-en un.
        </p>
        <div className="bn-wish-missing-actions">
          <Link href="/#composer" className="bn-btn bn-btn--accent">
            Composer un vœu
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/" className="bn-btn bn-btn--ghost">
            <ArrowLeft size={16} aria-hidden="true" />
            Retour à la maison
          </Link>
        </div>
        <p className="bn-wish-missing-note">
          <span aria-hidden="true">✦</span>
          Astuce : un lien BONANA valide commence toujours par <code>/w/</code> suivi d’une longue
          suite de lettres et de chiffres.
        </p>
      </div>
      <footer className="bn-wish-missing-foot">BONANA — le luxe d’un mot juste</footer>
    </main>
  );
}
