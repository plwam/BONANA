import type { MetadataRoute } from "next";
import { SITE_NAME, SITE_SHORT_DESCRIPTION } from "@/lib/seo";

// Manifeste PWA : installation sur l'écran d'accueil, couleurs de la maison.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Le luxe d’un mot juste`,
    short_name: SITE_NAME,
    description: SITE_SHORT_DESCRIPTION,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f5f0e8",
    theme_color: "#a51c3b",
    lang: "fr-FR",
    dir: "ltr",
    categories: ["lifestyle", "social"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
