import { Modal } from "./Modal";
import { StarsInput } from "./Stars";
import type { Book } from "../lib/types";

function formatDate(ts: number): string {
  if (!ts) return "";
  return new Date(ts).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function BookDetailModal({
  book,
  onClose,
  onRate,
  onToggleStatus,
  onEdit,
  onDelete,
}: {
  book: Book;
  onClose: () => void;
  onRate: (rating: number) => void;
  onToggleStatus: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Modal onClose={onClose} labelledBy="detailTitle" maxWidth={460}>
      <h2
        id="detailTitle"
        className="mb-1 pr-8 text-[23px] leading-[1.2]"
        style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}
      >
        {book.title}
      </h2>
      <p className="text-[15px]" style={{ color: "var(--color-ink-soft)", fontStyle: "italic" }}>
        {book.author}
      </p>

      <p className="mt-3 text-[13px]" style={{ color: "var(--color-ink-mute)" }}>
        Indicado por {book.addedBy} · {formatDate(book.createdAt)}
      </p>

      {book.status === "lido" && (
        <div className="mt-4 flex items-center gap-3">
          <span className="text-[13px]" style={{ color: "var(--color-ink-soft)" }}>Avaliação</span>
          <StarsInput value={book.rating} onChange={onRate} size={20} />
        </div>
      )}

      {book.note ? (
        <p
          className="mt-4 border-l-2 pl-4 text-[14.5px] leading-relaxed"
          style={{ borderColor: "var(--color-accent)", color: "var(--color-ink)" }}
        >
          {book.note}
        </p>
      ) : (
        <p className="mt-4 text-[14px]" style={{ color: "var(--color-ink-mute)", fontStyle: "italic" }}>
          Sem comentário ainda.
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleStatus}
          className="px-3.5 py-2 text-[13.5px] font-medium transition-colors"
          style={{
            color: "var(--color-ink)",
            border: "1px solid var(--color-line-strong)",
            borderRadius: "var(--radius-sm)",
          }}
        >
          {book.status === "lido" ? "Marcar como quero ler" : "Marcar como já li"}
        </button>
        <div className="ml-auto flex gap-2.5">
          <button
            type="button"
            onClick={onEdit}
            className="px-3.5 py-2 text-[13.5px] font-medium transition-colors"
            style={{
              color: "var(--color-ink-soft)",
              border: "1px solid var(--color-line-strong)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            Editar
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="px-3.5 py-2 text-[13.5px] font-medium transition-colors"
            style={{
              color: "var(--color-danger)",
              border: "1px solid color-mix(in oklch, var(--color-danger) 35%, transparent)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            Excluir
          </button>
        </div>
      </div>
    </Modal>
  );
}
