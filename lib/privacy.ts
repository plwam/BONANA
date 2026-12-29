// Politique de confidentialité : BONANA ne stocke aucun vœu et ne pose aucun
// traceur. Cette page explique simplement ce qui reste dans le navigateur.
export interface PrivacySection {
  id: string;
  title: string;
  paragraphs: string[];
  items?: string[];
}

export const privacy = {
  eyebrow: "Transparence",
  title: "Vos mots restent",
  titleItalic: "les vôtres.",
  updated: "Dernière mise à jour : 29 décembre 2026",
  intro:
    "BONANA est une maison de vœux sans compte, sans base de données et sans traqueurs. Voici, en toute simplicité, ce que le site fait — et surtout ce qu’il ne fait pas — de vos informations.",
  sections: [
    {
      id: "aucun-stockage",
      title: "Aucun vœu n’est stocké sur nos serveurs",
      paragraphs: [
        "Lorsque vous composez un vœu, tout se passe dans votre navigateur. Le message, le prénom, l’écrin et le lien choisis sont encodés dans un jeton glissé dans l’adresse du lien unique (/w/…).",
        "Ce jeton n’est pas chiffré : il est simplement encodé en base64url. Toute personne qui possède le lien peut lire le vœu. Ne mettez dans votre message rien que vous ne diriez pas à voix haute, et ne partagez le lien qu’avec la personne concernée.",
        "BONANA ne reçoit, ne copie et ne conserve ni le contenu de votre vœu, ni le prénom du destinataire, ni votre adresse e-mail ou votre numéro WhatsApp.",
      ],
    },
    {
      id: "navigateur",
      title: "Ce qui reste dans votre navigateur",
      paragraphs: [
        "Le site n’utilise aucun cookie publicitaire ni analytique. Une seule préférence facultative est enregistrée localement par votre navigateur :",
      ],
      items: [
        "bonana-theme (localStorage) : mémorise votre choix de thème clair ou sombre. Vous pouvez l’effacer à tout moment en vidant le stockage du site ou en changeant simplement de thème.",
      ],
    },
    {
      id: "whatsapp-email",
      title: "WhatsApp et e-mail",
      paragraphs: [
        "Si vous choisissez d’envoyer un vœu par WhatsApp ou par e-mail, BONANA ouvre un lien wa.me ou mailto: avec votre message et le lien unique déjà rédigés. Rien ne part automatiquement : vous gardez toujours la main avant l’envoi.",
        "Ces services tiers (WhatsApp, votre messagerie) appliquent leurs propres règles de confidentialité, indépendantes de BONANA. Nous ne recevons aucune confirmation de lecture ni de livraison.",
      ],
    },
    {
      id: "hebergement",
      title: "Hébergement et journaux techniques",
      paragraphs: [
        "Le site est hébergé sur Vercel. Comme tout hébergeur, Vercel peut traiter des journaux techniques minimaux (adresse IP, agent utilisateur, date et page demandée) pour assurer la sécurité et le bon fonctionnement du service.",
        "BONANA n’ajoute ni script d’analyse, ni pixel de suivi, ni régie publicitaire. Les pages de vœux (/w/…) demandent aux moteurs de recherche de ne pas les indexer et de ne pas suivre leurs liens.",
      ],
    },
    {
      id: "droits",
      title: "Vos choix, vos droits",
      paragraphs: [
        "Comme aucune donnée personnelle n’est conservée par BONANA, il n’y a rien à exporter ni à supprimer côté serveur. Vous maîtrisez le lien que vous créez : une fois supprimé de votre côté, il n’existe plus que chez les personnes à qui vous l’avez transmis.",
        "Pour toute question sur cette page ou pour signaler un problème, vous pouvez ouvrir une discussion publique sur le dépôt du projet.",
      ],
    },
  ] satisfies PrivacySection[],
  contact: {
    label: "Ouvrir une discussion sur GitHub",
    href: "https://github.com/plwam/BONANA/issues",
  },
};
