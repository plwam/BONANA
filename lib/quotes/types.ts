import type { ToneId } from "@/lib/wish";

export interface Quote {
  id: string;
  text: string;
  author: string;
  tone: ToneId;
}

export interface QuoteTone {
  id: ToneId;
  label: string;
  kicker: string;
  description: string;
}
