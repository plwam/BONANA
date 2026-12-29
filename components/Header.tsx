"use client";

// En-tête fixe : transparent sur le hero, ivoire au défilement, menu plein écran sur mobile.

import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { nav } from "@/lib/nav";

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function getScrolled() {
  return window.scrollY > 28;
}

export default function Header() {
  const scrolled = useSyncExternalStore(subscribeScroll, getScrolled, () => false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const className = [
    "bn-header",
    scrolled ? "is-scrolled" : "",
    open ? "is-menu-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={className}>
        <div className="bn-header-inner bn-wrap">
          <Logo href="#top" />
          <nav className="bn-nav" aria-label="Navigation principale">
            {nav.map((item) => (
              <a key={item.href} href={item.href} className="bn-nav-link">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="bn-header-actions">
            <ThemeToggle />
            <a href="#composer" className="bn-btn bn-btn--nav bn-btn--sm">
              Composer
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="bn-burger"
              aria-expanded={open}
              aria-controls="bn-mobile-menu"
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="bn-mobile" id="bn-mobile-menu">
          <div className="bn-mobile-inner">
            <p className="bn-mobile-kicker">BONANA — Maison de vœux</p>
            <nav className="bn-mobile-nav" aria-label="Navigation mobile">
              {nav.map((item, index) => (
                <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </a>
              ))}
              <a href="#composer" onClick={() => setOpen(false)}>
                Composer un vœu
                <span>{String(nav.length + 1).padStart(2, "0")}</span>
              </a>
            </nav>
            <div className="bn-mobile-foot">
              <a
                href="#composer"
                className="bn-btn"
                onClick={() => setOpen(false)}
              >
                Écrire mon vœu
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <ThemeToggle />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
