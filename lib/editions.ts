import type { EditionId } from "@/lib/wish";
import type { SiteImage } from "@/lib/types";

export interface EditionPalette {
  background: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  onAccent: string;
  line: string;
  glow: string;
}

export interface Edition {
  id: EditionId;
  number: string;
  name: string;
  kicker: string;
  description: string;
  /** Ambiance de la page vœu : fond clair ou sombre. */
  mode: "clair" | "sombre";
  image: SiteImage;
  caption: string;
  palette: EditionPalette;
}

export const editions: Edition[] = [
  {
    id: "ivoire",
    number: "01",
    name: "Ivoire",
    kicker: "La douceur",
    description:
      "Un écrin de lumière, des roses poudrées et une écriture à fleur de peau. L’élégance discrète de ce que l’on n’ose pas dire trop fort.",
    mode: "clair",
    image: {
      src: "/images/roses.jpg",
      alt: "Bouquet de roses rose poudré aux pétales délicatement enroulés",
    },
    caption: "Roses poudrées, lumière blonde et mots murmurés.",
    palette: {
      background: "#f4ece2",
      surface: "#fffaf4",
      ink: "#1c1512",
      muted: "#6e5d53",
      accent: "#a12f46",
      onAccent: "#fffaf4",
      line: "#d8c6b5",
      glow: "#e9c9c2",
    },
  },
  {
    id: "minuit",
    number: "02",
    name: "Minuit",
    kicker: "Le mystère",
    description:
      "Bleu nuit, or champagne et promesses que l’on garde précieusement. Pour les vœux qui se lisent à la lueur d’une bougie.",
    mode: "sombre",
    image: {
      src: "/images/cadeaux.jpg",
      alt: "Coffrets cadeaux rubanés d’or et de rouge posés sur un bois sombre",
    },
    caption: "Coffrets noués, nuit profonde et promesses dorées.",
    palette: {
      background: "#0c1220",
      surface: "#141c2e",
      ink: "#f7f0e4",
      muted: "#b9b4ad",
      accent: "#dcb76e",
      onAccent: "#17120a",
      line: "#2b3448",
      glow: "#3c4a6b",
    },
  },
  {
    id: "rouge",
    number: "03",
    name: "Rouge",
    kicker: "L’audace",
    description:
      "Le rouge assume, le geste est franc. Un écrin intense pour les vœux qui ne passent pas inaperçus et les déclarations sans détour.",
    mode: "sombre",
    image: {
      src: "/images/levres.jpg",
      alt: "Détail de lèvres rouge passion sur un sourire éclatant",
    },
    caption: "Rouge carmin, sourire franc et battements accélérés.",
    palette: {
      background: "#170b0c",
      surface: "#251113",
      ink: "#fbf1eb",
      muted: "#cbb3ad",
      accent: "#ef5a6e",
      onAccent: "#1b0a0c",
      line: "#45202a",
      glow: "#7a1f2d",
    },
  },
  {
    id: "aurore",
    number: "04",
    name: "Aurore",
    kicker: "L’évidence",
    description:
      "La lumière dorée d’une fin de journée, les pieds dans l’eau et les mots qui réchauffent. Pour les vœux lumineux, amoureux ou pleins d’élan.",
    mode: "clair",
    image: {
      src: "/images/couple-plage.jpg",
      alt: "Couple main dans la main marchant dans l’eau face à un coucher de soleil doré",
    },
    caption: "Fin du jour, horizon ouvert et deux mains qui se trouvent.",
    palette: {
      background: "#fbf0e4",
      surface: "#fff9f2",
      ink: "#2b1a13",
      muted: "#785f52",
      accent: "#b9502c",
      onAccent: "#fff9f1",
      line: "#e6ceb8",
      glow: "#f2c08d",
    },
  },
];

export function getEdition(id: EditionId): Edition {
  return editions.find((edition) => edition.id === id) ?? editions[0];
}

/** Convertit la palette d’une édition en variables CSS pour la page vœu. */
export function editionCssVars(edition: Edition): Record<string, string> {
  const { palette } = edition;
  return {
    "--wx-bg": palette.background,
    "--wx-surface": palette.surface,
    "--wx-ink": palette.ink,
    "--wx-muted": palette.muted,
    "--wx-accent": palette.accent,
    "--wx-on-accent": palette.onAccent,
    "--wx-line": palette.line,
    "--wx-glow": palette.glow,
  };
}
