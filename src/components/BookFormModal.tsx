import { useState } from "react";
import { Modal } from "./Modal";
import { StarsInput } from "./Stars";
import type { Book, BookDraft, BookStatus } from "../lib/types";

const fieldClass = "w-full px-3 py-2.5 text-[15px] outline-none transition-colors";
const fieldStyle: React.CSSProperties = {
  fontFamily: "var(--font-body)",
  background: "var(--color-surface)",
  color: "var(--color-ink)",
  border: "1px solid var(--color-line-strong)",
  borderRadius: "var(--radius-sm)",
};
const labelClass = "text-[13px] font-medium";
const labelStyle: React.CSSProperties = { color: "var(--color-ink-soft)" };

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
      <h2
        id="formTitle"
        className="mb-5 text-[20px]"
        style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}
      >
        {isEditing ? "Editar livro" : "Novo livro"}
      </h2>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Field label="Título" htmlFor="titleInput">
          <input
            id="titleInput"
            className={fieldClass}
            style={fieldStyle}
            value={title}
            maxLength={120}
            autoComplete="off"
            onChange={(e) => setTitle(e.target.value)}
            onFocus={focusBorder}
            onBlur={blurBorder}
            required
          />
        </Field>

        <Field label="Autor(a)" htmlFor="authorInput">
          <input
            id="authorInput"
            className={fieldClass}
            style={fieldStyle}
            value={author}
            maxLength={80}
            autoComplete="off"
            onChange={(e) => setAuthor(e.target.value)}
            onFocus={focusBorder}
            onBlur={blurBorder}
            required
          />
        </Field>

        <Field label="Seu nome" htmlFor="nameInput">
          <input
            id="nameInput"
            className={fieldClass}
            style={fieldStyle}
            value={addedBy}
            maxLength={40}
            autoComplete="off"
            onChange={(e) => setAddedBy(e.target.value)}
            onFocus={focusBorder}
            onBlur={blurBorder}
            required
          />
        </Field>

        <Field label="Por que você recomenda? (opcional)" htmlFor="noteInput">
          <textarea
            id="noteInput"
            className={`${fieldClass} resize-y`}
            style={fieldStyle}
            value={note}
            maxLength={400}
            rows={3}
            placeholder="Um comentário rápido sobre o livro..."
            onChange={(e) => setNote(e.target.value)}
            onFocus={focusBorder}
            onBlur={blurBorder}
          />
        </Field>

        <div className="flex flex-col gap-2">
          <span className={labelClass} style={labelStyle}>Status</span>
          <div className="flex gap-2">
            <StatusButton active={status === "quero-ler"} onClick={() => setStatus("quero-ler")}>
              Quero ler
            </StatusButton>
            <StatusButton active={status === "lido"} onClick={() => setStatus("lido")}>
              Já li
            </StatusButton>
          </div>
        </div>

        {status === "lido" && (
          <div className="flex flex-col gap-2">
            <span className={labelClass} style={labelStyle}>Avaliação</span>
            <StarsInput value={rating} onChange={setRating} />
          </div>
        )}

        <div className="mt-1 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-[14px] font-medium transition-colors"
            style={{
              color: "var(--color-ink-soft)",
              border: "1px solid var(--color-line-strong)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!canSave || saving}
            className="px-4 py-2.5 text-[14px] font-medium transition-colors disabled:opacity-40"
            style={{
              background: "var(--color-accent)",
              color: "var(--color-surface)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            {saving ? "Salvando..." : isEditing ? "Salvar" : "Adicionar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className={labelClass} style={labelStyle} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </div>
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
      className="flex-1 py-2.5 text-[14px] font-medium transition-colors"
      style={
        active
          ? { background: "var(--color-ink)", color: "var(--color-surface)", border: "1px solid var(--color-ink)", borderRadius: "var(--radius-sm)" }
          : { background: "var(--color-surface)", color: "var(--color-ink-soft)", border: "1px solid var(--color-line-strong)", borderRadius: "var(--radius-sm)" }
      }
    >
      {children}
    </button>
  );
}

function focusBorder(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
  e.currentTarget.style.borderColor = "var(--color-accent)";
}
function blurBorder(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
  e.currentTarget.style.borderColor = "var(--color-line-strong)";
}
