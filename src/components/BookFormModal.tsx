import { useState } from "react";
import { Modal } from "./Modal";
import { StarsInput } from "./Stars";
import { Field } from "./Field";
import type { Book, BookDraft, BookStatus } from "../lib/types";

export function BookFormModal({
  editing,
  rememberedName,
  onClose,
  onSubmit,
}: {
  editing: Book | null;
  rememberedName: string;
  onClose: () => void;
  onSubmit: (draft: BookDraft) => Promise<void> | void;
}) {
  const [title, setTitle] = useState(editing?.title ?? "");
  const [author, setAuthor] = useState(editing?.author ?? "");
  const [addedBy, setAddedBy] = useState(editing?.addedBy ?? rememberedName);
  const [note, setNote] = useState(editing?.note ?? "");
  const [status, setStatus] = useState<BookStatus>(editing?.status ?? "quero-ler");
  const [rating, setRating] = useState(editing?.rating ?? 0);
  const [saving, setSaving] = useState(false);

  const isEditing = !!editing;
  const canSave = !!(title.trim() && author.trim() && addedBy.trim());

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSave || saving) return;
    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        author: author.trim(),
        addedBy: addedBy.trim(),
        note: note.trim(),
        status,
        rating: status === "lido" ? rating : 0,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal onClose={onClose} labelledBy="formTitle" maxWidth={440}>
      <h2 id="formTitle" className="mb-6 pr-8 text-[21px]" style={{ fontWeight: 700 }}>
        {isEditing ? "Editar livro" : "Indicar livro"}
      </h2>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Field label="Título" htmlFor="titleInput">
          <input
            id="titleInput"
            className="field"
            value={title}
            maxLength={120}
            autoComplete="off"
            placeholder="Título do livro"
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </Field>

        <Field label="Autora / Autor" htmlFor="authorInput">
          <input
            id="authorInput"
            className="field"
            value={author}
            maxLength={80}
            autoComplete="off"
            placeholder="Quem escreveu"
            onChange={(e) => setAuthor(e.target.value)}
            required
          />
        </Field>

        <Field label="Seu nome" htmlFor="nameInput">
          <input
            id="nameInput"
            className="field"
            value={addedBy}
            maxLength={40}
            autoComplete="off"
            placeholder="Como o grupo te chama"
            onChange={(e) => setAddedBy(e.target.value)}
            required
          />
        </Field>

        <Field label="Por que você recomenda? (opcional)" htmlFor="noteInput">
          <textarea
            id="noteInput"
            className="field resize-y"
            value={note}
            maxLength={400}
            rows={3}
            placeholder="Um comentário rápido sobre o livro..."
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>

        <Field label="Status">
          <div className="flex gap-2">
            <StatusButton active={status === "quero-ler"} onClick={() => setStatus("quero-ler")}>
              Quero ler
            </StatusButton>
            <StatusButton active={status === "lido"} onClick={() => setStatus("lido")}>
              Já li
            </StatusButton>
          </div>
        </Field>

        {status === "lido" && (
          <Field label="Avaliação">
            <StarsInput value={rating} onChange={setRating} />
          </Field>
        )}

        <div className="mt-2 flex flex-col gap-2">
          <button type="submit" disabled={!canSave || saving} className="btn-brand w-full">
            {saving ? "Salvando..." : isEditing ? "Salvar alterações" : "Adicionar à estante"}
          </button>
          <button type="button" onClick={onClose} className="btn-ghost w-full">
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  );
}

function StatusButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="flex-1 py-3 text-[14px] font-medium transition-colors"
      style={{
        borderRadius: "var(--radius-pill)",
        background: active ? "var(--gradient-brand)" : "var(--color-surface-soft)",
        color: active ? "#fff" : "var(--color-ink-soft)",
        boxShadow: active ? "var(--shadow-brand)" : "none",
      }}
    >
      {children}
    </button>
  );
}
