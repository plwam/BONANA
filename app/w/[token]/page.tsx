import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WishExperience from "@/components/WishExperience";
import {
  decodeWish,
  senderLabel,
  truncateText,
  WISH_PATH_PREFIX,
} from "@/lib/wish";
import { getEdition } from "@/lib/editions";
import { SITE_NAME } from "@/lib/seo";

interface WishPageProps {
  params: Promise<{ token: string }>;
}

export async function generateMetadata({ params }: WishPageProps): Promise<Metadata> {
  const { token } = await params;
  const wish = decodeWish(token);

  if (!wish) {
    return {
      title: "Ce vœu s’est envolé",
      description:
        "Ce lien de vœu BONANA est incomplet ou a été corrompu. Composez un nouveau vœu en quelques secondes.",
      robots: { index: false, follow: false },
    };
  }

  const signature = senderLabel({ sender: wish.sender, anonymous: wish.anonymous });
  const preview = truncateText(wish.message, 150);
  const title = wish.recipient
    ? `Un vœu pour ${wish.recipient}`
    : `${signature} t’a laissé un vœu`;
  const socialTitle = `${title} — ${SITE_NAME}`;
  const edition = getEdition(wish.edition);
  const url = `${WISH_PATH_PREFIX}${token}`;

  return {
    title,
    description: `« ${preview} » — un vœu signé ${signature}, à ouvrir dans l’écrin ${edition.name}.`,
    robots: { index: false, follow: false },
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

export default async function WishPage({ params }: WishPageProps) {
  const { token } = await params;
  const wish = decodeWish(token);

  if (!wish) notFound();

  return <WishExperience wish={wish} />;
}
