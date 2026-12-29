// Métadonnées d'une page de vœu : titre et description personnalisés à partir
// du jeton, toujours en noindex puisque le vœu est privé par nature.
import type { Metadata } from "next";
import { getEdition } from "./editions.ts";
import { SITE_NAME } from "./seo.ts";
import { WISH_PATH_PREFIX, decodeWish, senderLabel, truncateText } from "./wish.ts";

export const WISH_FALLBACK_TITLE = "Ce vœu s’est envolé";

export const WISH_FALLBACK_DESCRIPTION =
  "Ce lien de vœu BONANA est incomplet ou a été corrompu. Composez un nouveau vœu en quelques secondes.";

const NOINDEX: Metadata["robots"] = { index: false, follow: false };

export function buildWishMetadata(token: string): Metadata {
  const wish = decodeWish(token);

  if (!wish) {
    return {
      title: WISH_FALLBACK_TITLE,
      description: WISH_FALLBACK_DESCRIPTION,
      robots: NOINDEX,
    };
  }

  const signature = senderLabel({ sender: wish.sender, anonymous: wish.anonymous });
  const preview = truncateText(wish.message, 150);
  const title = wish.isPublic
    ? wish.recipient
      ? `Un vœu pour ${wish.recipient}`
      : "Un vœu pour tout le groupe"
    : wish.recipient
      ? `Un vœu pour ${wish.recipient}`
      : `${signature} t’a laissé un vœu`;
  const socialTitle = `${title} — ${SITE_NAME}`;
  const edition = getEdition(wish.edition);
  const url = `${WISH_PATH_PREFIX}${token}`;
  const kind = wish.isPublic ? "un vœu collectif" : "un vœu";

  return {
    title,
    description: `« ${preview} » — ${kind} signé ${signature}, à ouvrir dans l’écrin ${edition.name}.`,
    robots: NOINDEX,
    alternates: { canonical: url },
    openGraph: {
      title: socialTitle,
      description: preview,
      type: "article",
      url,
      siteName: SITE_NAME,
      locale: "fr_FR",
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: preview,
    },
  };
}
