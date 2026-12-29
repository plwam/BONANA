// En-tête d'une étape du composeur : numéro calligraphié, titre et consigne.
export default function StepHeader({
  index,
  title,
  hint,
}: {
  index: string;
  title: string;
  hint?: string;
}) {
  return (
    <div className="bn-step-head">
      <span className="bn-step-index" aria-hidden="true">
        {index}
      </span>
      <div>
        <h3 className="bn-step-title">{title}</h3>
        {hint ? <p className="bn-step-hint">{hint}</p> : null}
      </div>
    </div>
  );
}
