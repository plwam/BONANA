// Écran de chargement éditorial de la page d'accueil.
export default function Loading() {
  return (
    <main className="bn bn-loading" role="status" aria-live="polite">
      <div className="bn-loading-seal" aria-hidden="true">
        B
      </div>
      <p className="bn-loading-kicker">BONANA — Maison de vœux</p>
      <p className="bn-loading-text">La maison prépare vos mots…</p>
      <span className="bn-loading-bar" aria-hidden="true" />
      <span className="bn-visually-hidden">Chargement de la page d’accueil</span>
    </main>
  );
}
