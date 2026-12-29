"use client";

// Étape 03 — la signature : prénom ou anonymat, avec un interrupteur accessible.
import FieldError from "@/components/composer/FieldError";

interface SignatureFieldsProps {
  sender: string;
  anonymous: boolean;
  error?: string;
  onSenderChange: (value: string) => void;
  onAnonymousChange: (value: boolean) => void;
}

export default function SignatureFields({
  sender,
  anonymous,
  error,
  onSenderChange,
  onAnonymousChange,
}: SignatureFieldsProps) {
  return (
    <>
      <div className="bn-field">
        <label htmlFor="wish-sender" className="bn-field-label">
          <span>Votre prénom</span>
          <span className="bn-optional">{anonymous ? "Masqué" : "Signé"}</span>
        </label>
        <input
          id="wish-sender"
          name="sender"
          type="text"
          className="bn-input"
          value={anonymous ? "" : sender}
          onChange={(event) => onSenderChange(event.target.value)}
          disabled={anonymous}
          maxLength={40}
          placeholder={anonymous ? "Votre prénom reste secret" : "Paterne"}
          autoComplete="given-name"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "wish-sender-hint wish-sender-error" : "wish-sender-hint"}
        />
        <p className="bn-field-hint" id="wish-sender-hint">
          {anonymous
            ? "Le destinataire lira « Quelqu’un qui pense à toi »."
            : "Il apparaîtra en signature, juste sous votre message."}
        </p>
        <FieldError id="wish-sender-error" message={error} />
      </div>

      <label className="bn-switch">
        <input
          type="checkbox"
          name="anonymous"
          checked={anonymous}
          onChange={(event) => onAnonymousChange(event.target.checked)}
        />
        <span className="bn-switch-track" aria-hidden="true" />
        <span className="bn-switch-text">
          <strong>Rester anonyme</strong>
          <small>Votre prénom ne sera pas inscrit dans le lien.</small>
        </span>
      </label>
    </>
  );
}
