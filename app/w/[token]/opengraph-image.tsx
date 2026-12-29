import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getEdition } from "@/lib/editions";
import { loadOgFonts } from "@/lib/og-fonts";
import { decodeWish, senderLabel, truncateText } from "@/lib/wish";

export const runtime = "nodejs";

export const alt = "Un vœu reçu sur BONANA";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const EDITION_IMAGES: Record<string, string> = {
  ivoire: "roses.jpg",
  minuit: "cadeaux.jpg",
  rouge: "levres.jpg",
  aurore: "lumiere.jpg",
};

async function imageDataUrl(file: string): Promise<string | null> {
  try {
    const buffer = await readFile(join(process.cwd(), "public", "images", file));
    return `data:image/jpeg;base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

// Aperçu social d'un vœu : la palette de l'écrin, la lettre et sa signature.
// Un jeton invalide retombe sur une carte neutre aux couleurs de la maison.
export default async function WishOpenGraphImage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const wish = decodeWish(token);
  const fonts = await loadOgFonts();

  if (!wish) {
    return new ImageResponse(
      (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            background: "#130e0d",
            color: "#f5efe6",
            fontFamily: "Manrope",
            gap: 18,
          }}
        >
          <span
            style={{
              fontFamily: "Bodoni",
              fontStyle: "italic",
              fontSize: 92,
              color: "#e6c58e",
            }}
          >
            B
          </span>
          <span style={{ fontSize: 22, letterSpacing: 8 }}>BONANA</span>
          <span
            style={{
              fontFamily: "Bodoni",
              fontStyle: "italic",
              fontSize: 44,
              color: "#cbbdaf",
            }}
          >
            Ce vœu s’est envolé.
          </span>
        </div>
      ),
      { ...size, fonts },
    );
  }

  const edition = getEdition(wish.edition);
  const palette = edition.palette;
  const signature = senderLabel({ sender: wish.sender, anonymous: wish.anonymous });
  const message = truncateText(wish.message, 190);
  const greeting = wish.recipient ? `Pour ${wish.recipient},` : "Pour vous,";
  const image = await imageDataUrl(
    EDITION_IMAGES[edition.id] ?? edition.image.src.split("/").pop() ?? "",
  );

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          background: palette.background,
          color: palette.ink,
          padding: 56,
          fontFamily: "Manrope",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -200,
            right: -120,
            width: 620,
            height: 620,
            borderRadius: 999,
            background: palette.glow,
            opacity: 0.35,
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            width: "100%",
            height: "100%",
            gap: 44,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              flex: 1,
              padding: "8px 0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 44,
                  height: 44,
                  borderRadius: 999,
                  border: `2px solid ${palette.accent}`,
                  color: palette.accent,
                  fontFamily: "Bodoni",
                  fontStyle: "italic",
                  fontSize: 30,
                }}
              >
                B
              </div>
              <span style={{ fontSize: 18, letterSpacing: 7, color: palette.accent }}>
                BONANA
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  padding: "6px 14px",
                  borderRadius: 999,
                  border: `1px solid ${palette.line}`,
                  fontSize: 13,
                  letterSpacing: 3,
                  color: palette.muted,
                }}
              >
                ÉCRIN {edition.name.toUpperCase()}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 22, color: palette.muted, letterSpacing: 1 }}>
                {greeting}
              </span>
              <span
                style={{
                  marginTop: 12,
                  fontFamily: "Bodoni",
                  fontStyle: "italic",
                  fontSize: 52,
                  lineHeight: 1.16,
                  letterSpacing: -1,
                  color: palette.ink,
                }}
              >
                « {message} »
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: 18,
                borderTop: `1px solid ${palette.line}`,
              }}
            >
              <span style={{ display: "flex", alignItems: "baseline", fontSize: 24, color: palette.ink }}>
                <span style={{ color: palette.muted, marginRight: 8 }}>Signé</span>
                <span>{signature}</span>
              </span>
              <span style={{ fontSize: 15, letterSpacing: 3, color: palette.muted }}>
                À OUVRIR SUR BONANA
              </span>
            </div>
          </div>

          <div
            style={{
              position: "relative",
              display: "flex",
              width: 372,
              height: "100%",
              borderRadius: 6,
              overflow: "hidden",
              background: palette.surface,
              border: `1px solid ${palette.line}`,
            }}
          >
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element -- Satori n'utilise pas next/image
              <img
                src={image}
                width={372}
                height={518}
                style={{ objectFit: "cover", width: "100%", height: "100%" }}
                alt=""
              />
            ) : null}
            <div
              style={{
                position: "absolute",
                right: 18,
                bottom: 18,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 62,
                height: 62,
                borderRadius: 999,
                background: palette.accent,
                color: palette.onAccent,
                border: `3px solid ${palette.background}`,
                fontFamily: "Bodoni",
                fontStyle: "italic",
                fontSize: 36,
              }}
            >
              B
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
