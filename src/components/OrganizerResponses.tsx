import { ClockIcon, UsersIcon } from "./icons";
import { formatPhone } from "../lib/phone";
import type { ArchivedPoll, PollResponse } from "../lib/types";

function formatDateTime(ts: number): string {
  return new Date(ts).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* Quem respondeu a rodada atual — único lugar do app onde o telefone aparece. */
export function OrganizerResponses({ responses }: { responses: PollResponse[] }) {
  return (
    <section className="card mt-4 px-5 py-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[15px]" style={{ fontWeight: 700, color: "var(--color-accent)" }}>
          <UsersIcon width={17} height={17} />
          Quem já respondeu
        </h2>
        <span
          className="px-3 py-1 text-[12px] font-medium whitespace-nowrap"
          style={{
            background: "var(--color-accent-soft)",
            color: "var(--color-accent)",
            borderRadius: "var(--radius-pill)",
          }}
        >
          {responses.length} {responses.length === 1 ? "resposta" : "respostas"}
        </span>
      </div>

      {responses.length === 0 ? (
        <p className="mt-4 text-[13.5px]" style={{ color: "var(--color-ink-mute)" }}>
          Ninguém marcou o progresso ainda.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {responses.map((r) => (
            <li
              key={`${r.phone}-${r.answeredAt}`}
              className="px-4 py-3"
              style={{ background: "var(--color-surface-soft)", borderRadius: "var(--radius-md)" }}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[14.5px]" style={{ fontWeight: 600 }}>
                  {r.name}
                </span>
                <span className="text-[12px] whitespace-nowrap" style={{ color: "var(--color-ink-mute)" }}>
                  {formatDateTime(r.answeredAt)}
                </span>
              </div>
              <p className="mt-0.5 text-[13px]" style={{ color: "var(--color-ink-soft)" }}>
                {formatPhone(r.phone)}
                <span aria-hidden> · </span>
                {r.optionLabel}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* Rodadas encerradas, com o resultado congelado de cada uma. */
export function OrganizerHistory({ polls }: { polls: ArchivedPoll[] }) {
  if (polls.length === 0) return null;

  return (
    <section className="card mt-4 px-5 py-6">
      <h2 className="flex items-center gap-2 text-[15px]" style={{ fontWeight: 700, color: "var(--color-accent)" }}>
        <ClockIcon width={17} height={17} />
        Rodadas anteriores
      </h2>

      <ul className="mt-4 flex flex-col gap-3">
        {polls.map((p) => (
          <li
            key={p.id}
            className="px-4 py-4"
            style={{ background: "var(--color-surface-soft)", borderRadius: "var(--radius-md)" }}
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[14.5px]" style={{ fontWeight: 600 }}>
                {p.bookTitle}
              </span>
              <span className="text-[12px] whitespace-nowrap" style={{ color: "var(--color-ink-mute)" }}>
                {new Date(p.archivedAt).toLocaleDateString("pt-BR")}
              </span>
            </div>
            {p.bookAuthor && (
              <p className="text-[12.5px]" style={{ color: "var(--color-ink-mute)" }}>
                {p.bookAuthor}
              </p>
            )}

            <ul className="mt-3 flex flex-col gap-1.5">
              {p.options.map((o) => (
                <li key={o.label} className="flex items-center justify-between gap-3 text-[13px]">
                  <span style={{ color: "var(--color-ink-soft)" }}>{o.label}</span>
                  <span style={{ color: "var(--color-accent)", fontWeight: 600 }}>{o.total}</span>
                </li>
              ))}
            </ul>

            <p className="mt-3 text-[12px]" style={{ color: "var(--color-ink-mute)" }}>
              {p.totalResponses} {p.totalResponses === 1 ? "resposta" : "respostas"} no total
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
