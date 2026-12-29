"use client";

// Étape 02 — le mot juste : zone de texte, compteur, formules d'inspiration
// adaptées à la relation choisie.
import { WandSparkles } from "lucide-react";
import { getTone } from "@/lib/quotes";
import { getRelation } from "@/lib/relations";
import { getTemplatesFor } from "@/lib/templates";
import { WISH_LIMITS, type RelationId, type ToneId } from "@/lib/wish";
import FieldError from "@/components/composer/FieldError";

interface MessageFieldProps {
  value: string;
  relation: RelationId | "";
  showTemplates: boolean;
  error?: string;
  onChange: (value: string) => void;
  onToggleTemplates: () => void;
  onPickTemplate: (text: string) => void;
}

export default function MessageField({
  value,
  relation,
  showTemplates,
  error,
  onChange,
  onToggleTemplates,
  onPickTemplate,
}: MessageFieldProps) {
  const templates = getTemplatesFor(relation);
  const tone: ToneId = relation ? getRelation(relation).tone : "amour";
  const toneLabel = getTone(tone).label;
  const count = value.length;
  const nearLimit = count > WISH_LIMITS.message - 36;

  return (
    <>
      <label htmlFor="wish-message" className="bn-field-label">
        <span>Votre petite phrase</span>
        <span className="bn-optional">
          Ton {toneLabel} · {WISH_LIMITS.message} caractères max
        </span>
      </label>
      <textarea
        id="wish-message"
        name="message"
        className="bn-textarea"
        rows={4}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={WISH_LIMITS.message}
        placeholder="Écrivez ici le mot que vous n’osez pas dire à voix haute…"
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? "wish-message-counter wish-message-error" : "wish-message-counter"
        }
      />

      <div className="bn-message-toolbar">
        <button
          type="button"
          className="bn-inspire-btn"
          onClick={onToggleTemplates}
          aria-expanded={showTemplates}
          aria-controls="wish-templates"
        >
          <WandSparkles size={14} aria-hidden="true" />
          {showTemplates ? "Masquer les formules" : "Inspirez-moi"}
        </button>
        <span
          id="wish-message-counter"
          className={`bn-counter${nearLimit ? " is-near" : ""}`}
          aria-label={`${count} caractères sur ${WISH_LIMITS.message}`}
        >
          {count}/{WISH_LIMITS.message}
        </span>
      </div>

      <FieldError id="wish-message-error" message={error} />

      {showTemplates ? (
        <div className="bn-templates" id="wish-templates">
          <p className="bn-templates-title">
            Trois formules à adapter — cliquez pour les glisser dans votre message.
          </p>
          <div className="bn-templates-list">
            {templates.slice(0, 3).map((template) => (
              <button
                key={template.id}
                type="button"
                className="bn-template-option"
                onClick={() => onPickTemplate(template.text)}
              >
                <span>{template.text}</span>
                <em>Utiliser cette formule</em>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
