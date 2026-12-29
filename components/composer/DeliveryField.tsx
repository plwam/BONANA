"use client";

// Étape 05 — l'envoi : lien unique, WhatsApp ou e-mail, avec coordonnées
// demandées uniquement pour le canal sélectionné. Quand le service est actif,
// BONANA expédie lui-même le lien de façon anonyme.
import type { KeyboardEvent } from "react";
import { Link2, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import type { DeliveryCapabilities } from "@/lib/delivery";
import type { DeliveryChannel, ValidationErrors } from "@/lib/wish";
import FieldError from "@/components/composer/FieldError";

const channels = [
  { id: "link", label: "Lien public", icon: Link2 },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { id: "email", label: "E-mail", icon: Mail },
] as const;

interface DeliveryFieldProps {
  channel: DeliveryChannel;
  phone: string;
  email: string;
  errors: Pick<ValidationErrors, "phone" | "email">;
  delivery: DeliveryCapabilities;
  onChannelChange: (channel: DeliveryChannel) => void;
  onPhoneChange: (value: string) => void;
  onEmailChange: (value: string) => void;
}

export default function DeliveryField({
  channel,
  phone,
  email,
  errors,
  delivery,
  onChannelChange,
  onPhoneChange,
  onEmailChange,
}: DeliveryFieldProps) {
  const activeIndex = channels.findIndex((item) => item.id === channel);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const offset = event.key === "ArrowRight" ? 1 : channels.length - 1;
    const next = channels[(index + offset) % channels.length];
    onChannelChange(next.id);
    document.getElementById(`wish-channel-${next.id}`)?.focus();
  }

  return (
    <>
      <div className="bn-channel-tabs" role="tablist" aria-label="Mode d’envoi">
        {channels.map((item, index) => {
          const Icon = item.icon;
          const active = channel === item.id;
          return (
            <button
              key={item.id}
              id={`wish-channel-${item.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="wish-channel-panel"
              tabIndex={active ? 0 : -1}
              className={`bn-channel-tab${active ? " is-active" : ""}`}
              onClick={() => onChannelChange(item.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <Icon size={15} aria-hidden="true" />
              {item.label}
              {item.id !== "link" && delivery[item.id] ? (
                <span className="bn-channel-anon" title="Envoi anonyme par BONANA">
                  <ShieldCheck size={12} aria-hidden="true" />
                  <span className="bn-visually-hidden">Envoi anonyme</span>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div
        id="wish-channel-panel"
        role="tabpanel"
        aria-labelledby={`wish-channel-${channels[activeIndex]?.id ?? "link"}`}
        className="bn-channel-panel"
      >
        {channel === "link" ? (
          <p className="bn-delivery-note">
            <Link2 size={18} aria-hidden="true" />
            <span>
              <strong>Pour une personne ou tout un groupe.</strong> Un seul lien contient votre
              vœu : toute personne qui le reçoit peut l’ouvrir, autant de fois qu’elle le souhaite.
              Idéal pour un groupe WhatsApp, la famille ou les amis.
            </span>
          </p>
        ) : null}

        {channel === "whatsapp" ? (
          <div className="bn-field">
            <label htmlFor="wish-phone" className="bn-field-label">
              <span>Numéro WhatsApp du destinataire</span>
              <span className="bn-optional">
                {delivery.whatsapp ? "Envoi anonyme" : "Avec indicatif pays"}
              </span>
            </label>
            <input
              id="wish-phone"
              name="phone"
              type="tel"
              className="bn-input"
              value={phone}
              onChange={(event) => onPhoneChange(event.target.value)}
              placeholder="+243 812 345 678"
              autoComplete="tel"
              inputMode="tel"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "wish-phone-error" : "wish-phone-hint"}
            />
            <p className="bn-field-hint" id="wish-phone-hint">
              {delivery.whatsapp
                ? "BONANA envoie le lien depuis son propre compte WhatsApp. Le destinataire ne voit ni votre numéro ni votre nom : uniquement le lien du vœu."
                : "WhatsApp s’ouvrira avec votre vœu et son lien prêts à envoyer."}
            </p>
            <FieldError id="wish-phone-error" message={errors.phone} />
          </div>
        ) : null}

        {channel === "email" ? (
          <div className="bn-field">
            <label htmlFor="wish-email" className="bn-field-label">
              <span>Adresse e-mail du destinataire</span>
              <span className="bn-optional">
                {delivery.email ? "Envoi anonyme" : "Message prérempli"}
              </span>
            </label>
            <input
              id="wish-email"
              name="email"
              type="email"
              className="bn-input"
              value={email}
              onChange={(event) => onEmailChange(event.target.value)}
              placeholder="awa@exemple.com"
              autoComplete="email"
              inputMode="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "wish-email-error" : "wish-email-hint"}
            />
            <p className="bn-field-hint" id="wish-email-hint">
              {delivery.email
                ? "BONANA envoie un e-mail depuis sa propre adresse. Votre adresse n’est jamais montrée au destinataire : il reçoit uniquement le lien du vœu."
                : "Votre messagerie s’ouvrira avec l’objet et le texte déjà rédigés."}
            </p>
            <FieldError id="wish-email-error" message={errors.email} />
          </div>
        ) : null}
      </div>
    </>
  );
}
