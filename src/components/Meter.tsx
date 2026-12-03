/** "Medidor": 1–5 scale drawn as five squares (difficulty and terrain). */
export function Meter({ label, level }: { label: string; level: number }) {
  return (
    <span className="meter" role="img" aria-label={`${label}: ${level} de 5`}>
      <span className="meter__label">{label}</span>
      <span className="meter__scale" aria-hidden>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= level ? "meter__sq meter__sq--on" : "meter__sq"} />
        ))}
      </span>
    </span>
  );
}
