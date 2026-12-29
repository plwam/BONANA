import Link from "next/link";

// Signature de la maison : un sceau « B » et le wordmark BONANA.
export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="bn-logo" aria-label="BONANA — retour à l’accueil">
      <span className="bn-logo-seal" aria-hidden="true">
        B
      </span>
      <span className="bn-logo-text">
        <span className="bn-logo-name">BONANA</span>
        <span className="bn-logo-sub">Maison de vœux</span>
      </span>
    </Link>
  );
}
