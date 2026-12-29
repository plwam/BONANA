// Chargement de la page destinataire : court et feutré, sur fond nuit.
export default function WishLoading() {
  return (
    <main className="wx-loading" role="status" aria-live="polite">
      <div className="wx-loading-seal" aria-hidden="true">
        B
      </div>
      <p className="wx-loading-kicker">BONANA</p>
      <p className="wx-loading-text">On déplie le vœu…</p>
      <span className="wx-loading-bar" aria-hidden="true" />
      <span className="bn-visually-hidden">Ouverture du vœu en cours</span>
    </main>
  );
}
