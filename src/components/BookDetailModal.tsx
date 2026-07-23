import { Modal } from "./Modal";
import { StarsInput } from "./Stars";
import { TrashIcon } from "./icons";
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
  const read = book.status === "lido";

  return (
    <Modal onClose={onClose} labelledBy="detailTitle" maxWidth={460}>
      <span
        className="inline-block px-3 py-1 text-[11.5px] font-medium"
        style={{
          borderRadius: "var(--radius-pill)",
          background: "var(--color-accent-soft)",
          color: "var(--color-accent)",
        }}
      >
        {read ? "já li" : "quero ler"}
      </span>

      <h2
        id="detailTitle"
        className="mt-3 pr-8 text-[23px] leading-[1.2]"
        style={{ fontWeight: 700 }}
      >
        {book.title}
      </h2>
      <p className="mt-1 text-[15px]" style={{ color: "var(--color-ink-soft)" }}>
        {book.author}
      </p>

      <p className="mt-3 text-[13px]" style={{ color: "var(--color-ink-mute)" }}>
        Indicado por {book.addedBy} · {formatDate(book.createdAt)}
      </p>

      {read && (
        <div
          className="mt-5 flex items-center justify-between gap-3 px-4 py-3"
          style={{ background: "var(--color-surface-soft)", borderRadius: "var(--radius-md)" }}
        >
          <span className="text-[13px]" style={{ color: "var(--color-ink-soft)" }}>
            Avaliação
          </span>
          <StarsInput value={book.rating} onChange={onRate} size={22} />
        </div>
      )}

      {book.note ? (
        <p
          className="mt-4 px-4 py-3.5 text-[14.5px] leading-relaxed"
          style={{
            background: "var(--color-accent-soft)",
            borderRadius: "var(--radius-md)",
            color: "var(--color-ink)",
          }}
        >
          {book.note}
        </p>
      ) : (
        <p className="mt-4 text-[14px]" style={{ color: "var(--color-ink-mute)" }}>
          Sem comentário ainda.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-2">
        <button type="button" onClick={onToggleStatus} className="btn-brand w-full">
          {read ? "Marcar como quero ler" : "Marcar como já li"}
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={onEdit} className="btn-ghost flex-1">
            Editar
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="Excluir livro"
            className="btn-ghost"
            style={{ color: "var(--color-danger)" }}
          >
            <TrashIcon width={17} height={17} />
            Excluir
          </button>
        </div>
      </div>
    </Modal>
  );
}
