import { useEffect, useState } from "react";
import { Field } from "./Field";
import { PlusIcon, CloseIcon, SaveIcon, RefreshIcon } from "./icons";
import type { Book, Poll } from "../lib/types";

const MANUAL = "manual";

/*
  Configuração da enquete: livro da vez e faixas de progresso.

  Depois da primeira resposta o banco recusa qualquer mudança, então a tela
  inteira aparece travada, com o caminho de saída à vista: começar rodada nova.
*/
export function OrganizerPollForm({
  poll,
  prefill,
  books,
  locked,
  onSave,
  onNewRound,
}: {
  poll: Poll | null;
  prefill: { bookTitle: string; bookAuthor: string; options: string[] } | null;
  books: Book[];
  locked: boolean;
  onSave: (title: string, author: string, options: string[]) => Promise<void>;
  onNewRound: () => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [options, setOptions] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  // Recarrega os campos quando a rodada muda (salvou, arquivou, ou chegou
  // uma enquete criada em outro aparelho).
  useEffect(() => {
    const base = poll
      ? { bookTitle: poll.bookTitle, bookAuthor: poll.bookAuthor, options: poll.options.map((o) => o.label) }
      : prefill;
    setTitle(base?.bookTitle ?? "");
    setAuthor(base?.bookAuthor ?? "");
    setOptions(base?.options ?? []);
    setDraft("");
  }, [poll, prefill]);

  function addOption(raw: string) {
    const label = raw.trim();
    if (!label) return;
    if (options.some((o) => o.toLowerCase() === label.toLowerCase())) {
      setDraft("");
      return;
    }
    setOptions((prev) => [...prev, label]);
    setDraft("");
  }

  function pickBook(id: string) {
    if (id === MANUAL) return;
    const book = books.find((b) => b.id === id);
    if (!book) return;
    setTitle(book.title);
    setAuthor(book.author);
  }

  const canSave = title.trim().length > 0 && options.length >= 2 && !locked;

  async function handleSave() {
    if (!canSave || saving) return;
    setSaving(true);
    try {
      await onSave(title.trim(), author.trim(), options);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <section className="card px-5 py-6">
        <SectionTitle>Livro atual do grupo</SectionTitle>

        {locked && (
          <p
            className="mt-3 px-4 py-3 text-[13px] leading-relaxed"
            style={{
              background: "var(--color-accent-soft)",
              borderRadius: "var(--radius-md)",
              color: "var(--color-accent-strong)",
            }}
          >
            A rodada já tem resposta, então a enquete está congelada. Para mudar o
            livro ou as faixas, comece uma rodada nova aqui embaixo.
          </p>
        )}

        <div className="mt-4 flex flex-col gap-4">
          {books.length > 0 && !locked && (
            <Field label="Escolher da estante" htmlFor="bookPicker">
              <select
                id="bookPicker"
                className="field"
                defaultValue={MANUAL}
                onChange={(e) => pickBook(e.target.value)}
              >
                <option value={MANUAL}>Digitar manualmente</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author}
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field label="Título do livro" htmlFor="pollTitle">
            <input
              id="pollTitle"
              className="field"
              value={title}
              disabled={locked}
              maxLength={120}
              placeholder="Título do livro"
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>

          <Field label="Autora / Autor" htmlFor="pollAuthor">
            <input
              id="pollAuthor"
              className="field"
              value={author}
              disabled={locked}
              maxLength={80}
              placeholder="Autora / Autor"
              onChange={(e) => setAuthor(e.target.value)}
            />
          </Field>
        </div>

        <div className="mt-6">
          <SectionTitle>Faixas de progresso</SectionTitle>

          <ul className="mt-3 flex flex-col gap-2">
            {options.map((label, i) => (
              <li
                key={`${label}-${i}`}
                className="flex items-center gap-2 px-4 py-3"
                style={{
                  background: "var(--color-surface-soft)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <span className="min-w-0 flex-1 text-[14.5px]">{label}</span>
                {!locked && (
                  <button
                    type="button"
                    aria-label={`Remover ${label}`}
                    onClick={() => setOptions((prev) => prev.filter((_, j) => j !== i))}
                    className="grid h-7 w-7 shrink-0 place-items-center transition-colors"
                    style={{ color: "var(--color-danger)", borderRadius: "var(--radius-pill)" }}
                  >
                    <CloseIcon width={15} height={15} />
                  </button>
                )}
              </li>
            ))}
          </ul>

          {!locked && (
            <div className="mt-2 flex items-center gap-2">
              <input
                className="field"
                value={draft}
                maxLength={60}
                placeholder="ex: 0-100 páginas"
                aria-label="Nova faixa de progresso"
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addOption(draft);
                  }
                }}
              />
              <button
                type="button"
                aria-label="Adicionar faixa"
                onClick={() => addOption(draft)}
                disabled={!draft.trim()}
                className="grid h-[50px] w-[50px] shrink-0 place-items-center transition-colors disabled:opacity-40"
                style={{
                  background: "var(--color-accent-soft)",
                  color: "var(--color-accent)",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                <PlusIcon width={20} height={20} />
              </button>
            </div>
          )}

          {options.length < 2 && !locked && (
            <p className="mt-2 text-[12.5px]" style={{ color: "var(--color-ink-mute)" }}>
              Coloque pelo menos duas faixas para a enquete fazer sentido.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={!canSave || saving}
          className="btn-brand mt-6 w-full"
        >
          <SaveIcon width={18} height={18} />
          {saving ? "Salvando..." : "Salvar configuração"}
        </button>
      </section>

      <section className="card mt-4 px-5 py-6">
        <SectionTitle>Nova rodada</SectionTitle>
        <p className="mt-2 text-[13.5px] leading-relaxed" style={{ color: "var(--color-ink-mute)" }}>
          Arquiva a enquete atual com as respostas dela e libera a configuração
          para a próxima leitura — a cada semana ou a cada livro novo.
        </p>
        <button
          type="button"
          onClick={onNewRound}
          disabled={!poll}
          className="btn-ghost mt-4 w-full disabled:opacity-40"
        >
          <RefreshIcon width={17} height={17} />
          Começar rodada nova
        </button>
      </section>
    </>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-[15px]" style={{ fontWeight: 700, color: "var(--color-accent)" }}>
      {children}
    </h2>
  );
}
