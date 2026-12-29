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
        "Ce jeton n’est pas chiffré : il est simplement encodé en base64url. Toute personne qui possède le lien peut lire le vœu. Ne mettez dans votre message rien que vous ne diriez pas à voix haute, et ne partagez le lien qu’avec la personne concernée — ou avec votre groupe lorsque vous créez un vœu collectif.",
        "BONANA ne copie et ne conserve ni le contenu de votre vœu, ni le prénom du destinataire, ni votre adresse e-mail ou votre numéro WhatsApp.",
      ],
    },
    {
      id: "navigateur",
      title: "Ce qui reste dans votre navigateur",
      paragraphs: [
        "Le site n’utilise aucun cookie publicitaire ni analytique. Deux éléments facultatifs sont enregistrés localement par votre navigateur, et rien n’est envoyé à BONANA :",
      ],
      items: [
        "bonana-theme (localStorage) : mémorise votre choix de thème clair ou sombre. Vous pouvez l’effacer à tout moment en vidant le stockage du site ou en changeant simplement de thème.",
        "bonana-draft (localStorage) : conserve le vœu en cours de rédaction sur cet appareil pour vous permettre de le reprendre plus tard. Le numéro WhatsApp et l’adresse e-mail du destinataire n’y figurent jamais. Le brouillon s’efface dès l’envoi, ou via le bouton « Effacer ».",
      ],
    },
    {
      id: "lien-public",
      title: "Le lien public pour un groupe",
      paragraphs: [
        "Lorsque vous choisissez « Un groupe », BONANA crée un vœu collectif identifié par un simple lien public (/w/…). Vous pouvez le partager dans un groupe WhatsApp, une conversation ou par tout autre canal : chaque membre qui possède le lien peut ouvrir le vœu, sans compte et sans validation individuelle.",
        "Ce lien n’est jamais référencé sur les moteurs de recherche, ne disparaît pas après une première lecture et ne permet pas de savoir qui l’a ouvert : BONANA ne compte ni les visites, ni les clics, ni l’identité des personnes qui consultent le vœu.",
      ],
    },
    {
      id: "envoi-anonyme",
      title: "L’envoi anonyme par WhatsApp ou e-mail",
      paragraphs: [
        "Lorsque l’envoi direct est activé, BONANA expédie lui-même le lien du vœu depuis ses propres comptes : un compte WhatsApp professionnel et une adresse d’expédition dédiée. Le message reçu est neutre — « Un vœu vous attend sur BONANA » suivi du lien — et ne contient ni votre nom, ni votre numéro, ni votre adresse e-mail.",
        "Le numéro ou l’adresse du destinataire est transmis de manière éphémère à nos prestataires techniques (Meta WhatsApp Cloud API ou une passerelle d’envoi, et Resend ou Brevo pour l’e-mail) uniquement pour remettre ce message. BONANA ne l’enregistre pas et ne le réutilise pas. Ces prestataires appliquent leurs propres politiques de confidentialité.",
        "Si l’envoi direct n’est pas disponible, ou si vous préférez garder la main, BONANA ouvre simplement un lien wa.me ou mailto: avec le message et le lien déjà rédigés. Rien ne part automatiquement : c’est vous qui envoyez depuis votre propre compte, ce qui révèle alors vos coordonnées au destinataire.",
      ],
    },
    {
      id: "hebergement",
      title: "Hébergement et journaux techniques",
      paragraphs: [
        "Le site est hébergé sur Vercel. Comme tout hébergeur, Vercel peut traiter des journaux techniques minimaux (adresse IP, agent utilisateur, date et page demandée) pour assurer la sécurité et le bon fonctionnement du service.",
        "L’envoi anonyme est protégé par un limiteur de débit : votre adresse IP est utilisée en mémoire, quelques minutes au plus, pour éviter les envois massifs. Elle n’est ni conservée ni utilisée à d’autres fins.",
        "BONANA n’ajoute ni script d’analyse, ni pixel de suivi, ni régie publicitaire. Les pages de vœux (/w/…) demandent aux moteurs de recherche de ne pas les indexer et de ne pas suivre leurs liens.",
      ],
    },
    {
      id: "droits",
      title: "Vos choix, vos droits",
      paragraphs: [
        "Comme aucune donnée personnelle n’est conservée par BONANA, il n’y a rien à exporter ni à supprimer côté serveur. Vous maîtrisez le lien que vous créez : une fois supprimé de votre côté, il n’existe plus que chez les personnes à qui vous l’avez transmis.",
        "Cette page décrit l’intégralité du traitement réalisé par BONANA. Pour effacer les éléments conservés sur votre appareil, supprimez le stockage local du site dans les réglages de votre navigateur.",
      ],
    },
  ] satisfies PrivacySection[],
};
