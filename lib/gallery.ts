export interface GalleryItem {
  src: string;
  alt: string;
  title: string;
  category: string;
  text: string;
  /** Taille de la vignette dans la mosaïque éditoriale. */
  size: "large" | "tall" | "square";
}

export const gallery = {
  eyebrow: "Signatures",
  title: "Des images qui parlent avant les mots.",
  intro:
    "Chaque écrin BONANA puise son inspiration dans une lumière, un geste, une émotion. Une galerie d’amour et d’élan, à feuilleter comme un carnet de mode.",
  items: [
    {
      src: "/images/couple-plage.jpg",
      alt: "Couple main dans la main marchant dans l’eau face au coucher de soleil",
      title: "L’échappée",
      category: "Amour",
      text: "Deux silhouettes, une même direction.",
      size: "large",
    },
    {
      src: "/images/roses.jpg",
      alt: "Roses rose poudré aux pétales enroulés",
      title: "Ivoire",
      category: "Douceur",
      text: "Des pétales poudrés pour un aveu à fleur de peau.",
      size: "square",
    },
    {
      src: "/images/levres.jpg",
      alt: "Détail de lèvres rouge carmin sur un sourire",
      title: "Rouge",
      category: "Audace",
      text: "Quand un sourire dit tout ce qu’on n’écrit pas.",
      size: "tall",
    },
    {
      src: "/images/cadeaux.jpg",
      alt: "Coffrets cadeaux rubanés posés sur du bois sombre",
      title: "Minuit",
      category: "Célébration",
      text: "Les promesses emballées dans l’or et le silence.",
      size: "square",
    },
    {
      src: "/images/sourire.jpg",
      alt: "Femme souriante les mains sur les joues dans une lumière douce",
      title: "Lumière",
      category: "Motivation",
      text: "Le genre d’éclat qui rend le lundi supportable.",
      size: "tall",
    },
    {
      src: "/images/cafe.jpg",
      alt: "Tasse de cappuccino avec un cœur dessiné dans la mousse",
      title: "Rendez-vous",
      category: "Complicité",
      text: "Un cœur dans la mousse, deux tasses, mille projets.",
      size: "square",
    },
    {
      src: "/images/papillon.jpg",
      alt: "Papillon posé sur des fleurs colorées dans une lumière dorée",
      title: "Métamorphose",
      category: "Motivation",
      text: "Rien n’est figé : tout devient.",
      size: "large",
    },
    {
      src: "/images/mariage-aerien.jpg",
      alt: "Vue aérienne de mariés entourés de fleurs blanches et de feuillages",
      title: "Toujours",
      category: "Amour",
      text: "Un oui, une table, un ciel entier pour témoin.",
      size: "square",
    },
  ] satisfies GalleryItem[],
};
