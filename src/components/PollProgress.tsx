import { OpenBookIcon, SparkleIcon, UsersIcon } from "./icons";
import type { PollOption } from "../lib/types";

/*
  Progresso do grupo: só números. Quantas pessoas em cada faixa e a
  porcentagem — sem nomes, para ninguém se sentir cobrada por estar atrasada
  na leitura.
*/
export function PollProgress({
  options,
  total,
  highlightId,
}: {
  options: PollOption[];
  total: number;
  highlightId?: string | null;
}) {
  return (
    <section className="card px-5 py-6">
      <div className="flex items-center justify-between gap-3">
        <h2
          className="flex items-center gap-2 text-[15px]"
          style={{ fontWeight: 700, color: "var(--color-accent)" }}
        >
          <OpenBookIcon width={18} height={18} />
          Progresso do grupo
        </h2>
        <span
          className="flex items-center gap-1.5 px-3 py-1 text-[12px] font-medium whitespace-nowrap"
          style={{
            background: "var(--color-accent-soft)",
            color: "var(--color-accent)",
            borderRadius: "var(--radius-pill)",
          }}
        >
          <UsersIcon width={13} height={13} />
          {total} {total === 1 ? "resposta" : "respostas"}
        </span>
      </div>

      {total === 0 ? (
        <div
          className="mt-5 flex flex-col items-center px-5 py-9 text-center"
          style={{
            border: "1.5px dashed var(--color-line-strong)",
            borderRadius: "var(--radius-md)",
          }}
        >
          <SparkleIcon width={30} height={30} style={{ color: "var(--color-accent-light)" }} />
          <p className="mt-3 text-[15px] font-semibold" style={{ color: "var(--color-accent)" }}>
            Nenhuma resposta ainda
          </p>
          <p className="mt-1 text-[13px]" style={{ color: "var(--color-ink-mute)" }}>
            Seja a primeira a marcar seu progresso!
          </p>
        </div>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {options.map((o) => {
            const pct = total > 0 ? Math.round((o.total / total) * 100) : 0;
            const mine = o.id === highlightId;
            return (
              <li key={o.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span
                    className="min-w-0 flex-1 text-[14px]"
                    style={{
                      color: mine ? "var(--color-accent)" : "var(--color-ink)",
                      fontWeight: mine ? 600 : 400,
                    }}
                  >
                    {o.label}
                    {mine && (
                      <span className="ml-1.5 text-[12px]" style={{ fontWeight: 500 }}>
                        · você
                      </span>
                    )}
                  </span>
                  <span
                    className="text-[13px] whitespace-nowrap"
                    style={{ color: "var(--color-ink-mute)" }}
                  >
                    {o.total} · {pct}%
                  </span>
                </div>
                <div
                  className="mt-1.5 h-2.5 w-full overflow-hidden"
                  style={{
                    background: "var(--color-surface-soft)",
                    borderRadius: "var(--radius-pill)",
                  }}
                  role="img"
                  aria-label={`${o.label}: ${o.total} de ${total} (${pct}%)`}
                >
                  <div
                    className="h-full transition-[width] duration-500 ease-out"
                    style={{
                      width: `${pct}%`,
                      background: "var(--gradient-brand)",
                      borderRadius: "var(--radius-pill)",
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
