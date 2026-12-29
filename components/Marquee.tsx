import { strip } from "@/lib/strip";

// Ruban carmin défilant : les relations du cœur, comme un générique de mode.
export default function Marquee() {
  return (
    <div className="bn-marquee" aria-label={strip.label}>
      <div className="bn-marquee-track" aria-hidden="true">
        {[0, 1].map((setIndex) => (
          <div className="bn-marquee-set" key={setIndex}>
            {strip.words.map((word) => (
              <span key={`${setIndex}-${word}`}>
                {word}
                <i>✦</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
