"use client";

// Petit point doré qui accompagne le pointeur sur desktop, sans gêner les clics.

import { useEffect, useRef } from "react";

export default function Pointer() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const move = (event: PointerEvent) => {
      el.style.setProperty("--pointer-x", `${event.clientX}px`);
      el.style.setProperty("--pointer-y", `${event.clientY}px`);
      el.style.setProperty("--pointer-opacity", "0.9");
    };
    const leave = () => el.style.setProperty("--pointer-opacity", "0");

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      el.style.setProperty("--pointer-opacity", "0");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <div ref={ref} className="bn-pointer" aria-hidden="true" />;
}
