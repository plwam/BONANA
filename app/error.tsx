"use client";

// Frontière d'erreur de la page d'accueil : message rassurant et possibilité de réessayer.
import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="bn bn-wish-missing">
      <div className="bn-wish-missing-card">
        <p className="bn-eyebrow">Un mot s’est égaré</p>
        <h1>
          La page a <em>trébuché.</em>
        </h1>
        <p>
          Un accroc technique a interrompu le chargement. Rien n’est perdu : vos vœux voyagent dans
          leurs liens, pas sur nos serveurs. Réessayez dans un instant.
        </p>
        <div className="bn-wish-missing-actions">
          <button type="button" className="bn-btn bn-btn--accent" onClick={reset}>
            Réessayer
            <RotateCcw size={16} aria-hidden="true" />
          </button>
          <Link href="/" className="bn-btn bn-btn--ghost">
            <ArrowLeft size={16} aria-hidden="true" />
            Retour à la maison
          </Link>
        </div>
      </div>
    </main>
  );
}
