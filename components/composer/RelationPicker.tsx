"use client";

// Étape 01 — le lien : huit pastilles illustrées + prénom facultatif du destinataire.
import {
  Briefcase,
  Heart,
  HeartHandshake,
  Home,
  Share2,
  Sparkles,
  Star,
  Sun,
  Users,
} from "lucide-react";
import { relations, type Relation } from "@/lib/relations";
import type { RelationId, ValidationErrors } from "@/lib/wish";
import FieldError from "@/components/composer/FieldError";

const icons: Record<Relation["icon"], typeof Heart> = {
  sparkles: Sparkles,
  heart: Heart,
  home: Home,
  users: Users,
  star: Star,
  briefcase: Briefcase,
  "heart-handshake": HeartHandshake,
  sun: Sun,
};

interface RelationPickerProps {
  value: RelationId | "";
  recipient: string;
  errors: Pick<ValidationErrors, "relation" | "recipient">;
  onRelationChange: (relation: RelationId) => void;
  onRecipientChange: (recipient: string) => void;
}

export default function RelationPicker({
  value,
  recipient,
  errors,
  onRelationChange,
  onRecipientChange,
}: RelationPickerProps) {
  const isGroup = value === "groupe";
  return (
    <>
      <div
        className="bn-rel-grid"
        role="radiogroup"
        aria-label="Lien avec la personne ou le groupe"
        aria-describedby={errors.relation ? "wish-relation-error" : undefined}
      >
        {relations.map((relation) => {
          const Icon = icons[relation.icon];
          const active = value === relation.id;
          return (
            <label
              key={relation.id}
              className={`bn-rel-chip${active ? " is-active" : ""}`}
              title={relation.tagline}
            >
              <input
                type="radio"
                name="relation"
                value={relation.id}
                checked={active}
                onChange={() => onRelationChange(relation.id)}
                className="bn-visually-hidden"
              />
              <Icon size={16} aria-hidden="true" />
              <span>{relation.chip}</span>
            </label>
          );
        })}
      </div>
      <FieldError id="wish-relation-error" message={errors.relation} />

      {isGroup ? (
        <p className="bn-group-note">
          <Share2 size={16} aria-hidden="true" />
          <span>
            <strong>Vœu public pour un groupe.</strong> À l’étape 5, gardez « Lien public » :
            partagez-le dans votre groupe WhatsApp et chaque membre pourra ouvrir le vœu.
          </span>
        </p>
      ) : null}

      <div className="bn-field bn-field--recipient">
        <label htmlFor="wish-recipient" className="bn-field-label">
          <span>{isGroup ? "Nom du groupe" : "Son prénom"}</span>
          <span className="bn-optional">Facultatif</span>
        </label>
        <input
          id="wish-recipient"
          name="recipient"
          type="text"
          className="bn-input"
          value={recipient}
          onChange={(event) => onRecipientChange(event.target.value)}
          placeholder={isGroup ? "Les amis du quartier" : "Awa"}
          maxLength={40}
          autoComplete="off"
          aria-invalid={Boolean(errors.recipient)}
          aria-describedby={errors.recipient ? "wish-recipient-error" : "wish-recipient-hint"}
        />
        <p className="bn-field-hint" id="wish-recipient-hint">
          {isGroup
            ? "Pour personnaliser l’en-tête : « Pour Les amis du quartier, ». Laissez vide pour « À vous tous, »."
            : "Pour personnaliser l’en-tête : « Pour Awa, »."}
        </p>
        <FieldError id="wish-recipient-error" message={errors.recipient} />
      </div>
    </>
  );
}
