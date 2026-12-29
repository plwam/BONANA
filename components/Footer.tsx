import { ArrowUp, ArrowUpRight } from "lucide-react";
import Logo from "@/components/Logo";
import { footer } from "@/lib/footer";

// Pied de page encre : marque, trois colonnes de liens, mentions et retour en haut.
export default function Footer() {
  return (
    <footer className="bn-footer">
      <div className="bn-wrap">
        <div className="bn-footer-top">
          <div className="bn-footer-brand">
            <Logo href="#top" />
            <p>{footer.note}</p>
            <a
              href={footer.github.href}
              className="bn-footer-github"
              target="_blank"
              rel="noopener noreferrer"
            >
              {footer.github.label}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>

          <nav className="bn-footer-cols" aria-label="Liens de pied de page">
            {footer.columns.map((column) => (
              <div key={column.title} className="bn-footer-col">
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="bn-footer-bottom">
          <ul>
            {footer.meta.map((item) => (
              <li key={item}>{item}</li>
            ))}
            {footer.legal.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="bn-footer-legal-link">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#top" className="bn-footer-top-link">
            Retour en haut
            <ArrowUp size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
