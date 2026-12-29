"use client";

// Dernier filet de sécurité : erreur survenue dans le layout racine.
import { useEffect } from "react";

export default function GlobalError({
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
    <html lang="fr">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "32px 20px",
          background: "#f5f0e8",
          color: "#17120f",
          fontFamily: "Georgia, serif",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: 560 }}>
          <p
            style={{
              margin: 0,
              fontFamily: "Arial, sans-serif",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#a51c3b",
            }}
          >
            BONANA — Maison de vœux
          </p>
          <h1 style={{ margin: "16px 0 12px", fontSize: "clamp(2.4rem, 6vw, 3.8rem)", fontWeight: 400 }}>
            Un accroc <em style={{ color: "#a51c3b" }}>technique.</em>
          </h1>
          <p style={{ margin: "0 0 26px", fontFamily: "Arial, sans-serif", fontSize: 15, lineHeight: 1.7, color: "#6c5f56" }}>
            La maison de vœux rencontre un souci passager. Réessayez pour retrouver vos mots.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              minHeight: 50,
              padding: "0 26px",
              border: 0,
              background: "#a51c3b",
              color: "#fff8f2",
              fontFamily: "Arial, sans-serif",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Réessayer
          </button>
        </div>
      </body>
    </html>
  );
}
