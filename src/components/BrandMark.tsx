/*
  Marca do cabeçalho: um selo pequeno e chapado (sem gradiente/glow) com o "g"
  em serifa. É o único ponto onde o roxo da logo aparece com força.
*/
export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <div
      className="grid shrink-0 place-items-center select-none"
      style={{
        width: size,
        height: size,
        borderRadius: "var(--radius-sm)",
        background: "var(--color-accent)",
        color: "var(--color-surface)",
      }}
      aria-hidden="true"
    >
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 600,
          fontSize: size * 0.6,
          lineHeight: 1,
          marginTop: size * 0.03,
        }}
      >
        g
      </span>
    </div>
  );
}
