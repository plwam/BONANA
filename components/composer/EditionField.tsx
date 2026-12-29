"use client";

// Étape 04 — l'écrin : quatre miniatures radio pour choisir l'ambiance du vœu.
import Image from "next/image";
import { Check } from "lucide-react";
import { editions } from "@/lib/editions";
import type { EditionId } from "@/lib/wish";
import FieldError from "@/components/composer/FieldError";

interface EditionFieldProps {
  value: EditionId;
  error?: string;
  onChange: (edition: EditionId) => void;
}

export default function EditionField({ value, error, onChange }: EditionFieldProps) {
  return (
    <>
      <div
        className="bn-edition-options"
        role="radiogroup"
        aria-label="Écrin du vœu"
        aria-describedby={error ? "wish-edition-error" : undefined}
      >
        {editions.map((edition) => {
          const active = value === edition.id;
          return (
            <label
              key={edition.id}
              className={`bn-edition-option${active ? " is-active" : ""}`}
              title={edition.description}
            >
              <input
                type="radio"
                name="edition"
                value={edition.id}
                checked={active}
                onChange={() => onChange(edition.id)}
                className="bn-visually-hidden"
              />
              <span className="bn-edition-option-img" aria-hidden="true">
                <Image src={edition.image.src} alt="" fill sizes="180px" />
                <span className="bn-edition-option-check">
                  <Check size={13} aria-hidden="true" />
                </span>
              </span>
              <span className="bn-edition-option-name">{edition.name}</span>
              <span className="bn-edition-option-kicker">
                {edition.number} · {edition.kicker}
              </span>
            </label>
          );
        })}
      </div>
      <FieldError id="wish-edition-error" message={error} />
    </>
  );
}
