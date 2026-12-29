// Petits types partagés par les contenus éditoriaux du site.

export interface SiteImage {
  src: string;
  alt: string;
}

export interface NavItem {
  href: string;
  label: string;
}

export interface Fact {
  label: string;
  value: string;
}
