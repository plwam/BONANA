import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/lib/og-fonts";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export const alt = "BONANA — Le luxe d’un mot juste, maison de vœux";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Carte Open Graph de la maison : encre, or champagne et typographie Bodoni.
export default async function OpenGraphImage() {
  const fonts = await loadOgFonts();

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#130e0d",
          color: "#f5efe6",
          fontFamily: "Manrope",
          padding: "64px 72px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -180,
            right: -120,
            width: 560,
            height: 560,
            borderRadius: 999,
            background:
              "radial-gradient(circle, rgba(165,28,59,0.45) 0%, rgba(165,28,59,0) 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -220,
            left: -100,
            width: 520,
            height: 520,
            borderRadius: 999,
            background:
              "radial-gradient(circle, rgba(173,132,76,0.35) 0%, rgba(173,132,76,0) 70%)",
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 58,
                  height: 58,
                  borderRadius: 999,
                  border: "2px solid #ad844c",
                  color: "#e6c58e",
                  fontFamily: "Bodoni",
                  fontStyle: "italic",
                  fontSize: 38,
                }}
              >
                B
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 20, letterSpacing: 7, color: "#f5efe6" }}>
                  {SITE_NAME}
                </span>
                <span
                  style={{
                    fontFamily: "Bodoni",
                    fontStyle: "italic",
                    fontSize: 22,
                    color: "#bfb1a4",
                  }}
                >
                  Maison de vœux
                </span>
              </div>
            </div>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                border: "1px solid rgba(230,197,142,0.45)",
                color: "#e6c58e",
                fontSize: 15,
                letterSpacing: 4,
              }}
            >
              ÉDITION 2027
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 40 }}>
            <div style={{ display: "flex", flexDirection: "column", maxWidth: 780 }}>
              <span style={{ fontSize: 17, letterSpacing: 5, color: "#e6c58e" }}>
                VŒUX DE BONNE ANNÉE · AMOUR · MOTIVATION
              </span>
              <span
                style={{
                  marginTop: 18,
                  fontFamily: "Bodoni",
                  fontStyle: "italic",
                  fontSize: 96,
                  lineHeight: 1.02,
                  letterSpacing: -2,
                  color: "#fbf5ec",
                }}
              >
                Le luxe d’un mot juste.
              </span>
              <span style={{ marginTop: 22, fontSize: 24, lineHeight: 1.45, color: "#cbbdaf" }}>
                {SITE_DESCRIPTION}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                width: 168,
                height: 168,
                flexShrink: 0,
                borderRadius: 999,
                background: "#a51c3b",
                color: "#fff8f1",
                border: "6px solid rgba(230,197,142,0.55)",
              }}
            >
              <span
                style={{
                  fontFamily: "Bodoni",
                  fontStyle: "italic",
                  fontSize: 92,
                  lineHeight: 0.8,
                }}
              >
                B
              </span>
              <span style={{ marginTop: 8, fontSize: 11, letterSpacing: 3 }}>DEPUIS 2026</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 20,
              borderTop: "1px solid rgba(255,248,241,0.16)",
              fontSize: 16,
              letterSpacing: 3,
              color: "#9b8d80",
            }}
          >
            <span>Lien unique · WhatsApp · E-mail</span>
            <span>Sans compte · Sans base de données · Sans traqueur</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
