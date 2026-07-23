import { useState } from "react";
import { StarIcon } from "./icons";

const ON = "var(--color-accent-light)";
const OFF = "var(--color-line-strong)";

/** Estrelas somente-leitura (na lista e no detalhe). */
export function StarsDisplay({
  rating,
  size = 15,
}: {
  rating: number;
  size?: number;
}) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} de 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <StarIcon
          key={i}
          filled={i <= rating}
          width={size}
          height={size}
          style={{ color: i <= rating ? ON : OFF }}
        />
      ))}
    </span>
  );
}

/** Estrelas interativas (formulário e detalhe). */
export function StarsInput({
  value,
  onChange,
  size = 24,
}: {
  value: number;
  onChange: (v: number) => void;
  size?: number;
}) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div
      className="flex items-center gap-1"
      onMouseLeave={() => setHover(0)}
      role="group"
      aria-label="Avaliação em estrelas"
    >
      {[1, 2, 3, 4, 5].map((i) => {
        const active = i <= shown;
        return (
          <button
            key={i}
            type="button"
            aria-label={`${i} estrela${i > 1 ? "s" : ""}`}
            aria-pressed={i <= value}
            className="p-0.5 leading-none transition-transform"
            style={{ color: active ? ON : OFF, transform: active && hover === i ? "scale(1.12)" : "none" }}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(0)}
            onClick={() => onChange(i === value ? 0 : i)}
          >
            <StarIcon filled={active} width={size} height={size} />
          </button>
        );
      })}
    </div>
  );
}
