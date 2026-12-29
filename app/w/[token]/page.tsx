import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WishExperience from "@/components/WishExperience";
import { buildWishMetadata } from "@/lib/wish-meta";
import { decodeWish } from "@/lib/wish";

interface WishPageProps {
  params: Promise<{ token: string }>;
}

export async function generateMetadata({ params }: WishPageProps): Promise<Metadata> {
  const { token } = await params;
  return buildWishMetadata(token);
}

export default async function WishPage({ params }: WishPageProps) {
  const { token } = await params;
  const wish = decodeWish(token);

  if (!wish) notFound();

  return <WishExperience wish={wish} />;
}
