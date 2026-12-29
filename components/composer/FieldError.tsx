import { CircleAlert } from "lucide-react";

// Message d'erreur de champ, annoncé aux lecteurs d'écran.
export default function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p className="bn-field-error" id={id} role="alert">
      <CircleAlert size={13} aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}
