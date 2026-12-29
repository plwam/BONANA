// Constantes SEO partagées par les métadonnées, le sitemap, robots.txt,
// le manifeste et les données structurées (JSON-LD).
// L’URL publique est surchargeable via NEXT_PUBLIC_SITE_URL au déploiement.

export const DEFAULT_SITE_URL = "https://bonanasky.vercel.app";

/**
 * Normalise l'URL publique du site : espaces et slashs finaux retirés, seules
 * les URL http(s) absolues sont conservées. Toute valeur vide ou invalide
 * retombe sur l'URL de production pour ne jamais casser le SEO.
 */
export function normalizeSiteUrl(
  raw: string | undefined,
  fallback: string = DEFAULT_SITE_URL,
): string {
  const trimmed = raw?.trim();
  if (!trimmed) return fallback;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return fallback;
    if (!url.hostname) return fallback;
    return `${url.origin}${url.pathname.replace(/\/+$/g, "")}`;
  } catch {
    return fallback;
  }
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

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
