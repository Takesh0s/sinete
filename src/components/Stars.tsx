import { Icon } from "./Icon";

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  const rounded = Math.floor(value + 0.2);
  return (
    <span className="stars" role="img" aria-label={`Nota ${value.toLocaleString("pt-BR")} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon
          key={n}
          name="estrela"
          size={size}
          className={n <= rounded ? "stars__on" : "stars__off"}
        />
      ))}
    </span>
  );
}
