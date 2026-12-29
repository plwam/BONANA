import type { NavItem } from "@/lib/types";

export const nav: NavItem[] = [
  { href: "#maison", label: "La maison" },
  { href: "#editions", label: "Les écrins" },
  { href: "#rituel", label: "Le rituel" },
  { href: "#mots-justes", label: "Mots justes" },
  { href: "#avis", label: "Les mots reçus" },
];

export const footerNav: NavItem[] = [
  ...nav,
  { href: "#faq", label: "Questions" },
  { href: "#composer", label: "Composer un vœu" },
];
