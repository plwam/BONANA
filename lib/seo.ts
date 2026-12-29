// Constantes SEO partagées par les métadonnées, le sitemap, robots.txt,
// le manifeste et les données structurées (JSON-LD).
// L’URL publique est surchargeable via NEXT_PUBLIC_SITE_URL au déploiement.

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/g, "") ?? "https://bonanasky.vercel.app";

export const SITE_NAME = "BONANA";
export const SITE_LOCALE = "fr_FR";

export const SITE_TITLE = "BONANA — Le luxe d’un mot juste | Maison de vœux";

export const SITE_DESCRIPTION =
  "BONANA transforme vos pensées en vœux de haute couture : choisissez un lien, écrivez un mot juste, envoyez par WhatsApp, e-mail ou lien unique. Sans compte, sans base de données.";

export const SITE_SHORT_DESCRIPTION =
  "Des vœux de haute couture à envoyer par WhatsApp, e-mail ou lien unique.";

export const SITE_KEYWORDS = [
  "BONANA",
  "vœux",
  "vœux de bonne année",
  "bonne année 2027",
  "carte de vœux en ligne",
  "message d'amour",
  "motivation",
  "my crush",
  "souhaiter bonne fête",
  "lien de vœu",
  "message WhatsApp",
  "maison de vœux",
];

export const SITE_TWITTER = "@bonanasky";
