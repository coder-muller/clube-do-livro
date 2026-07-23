import { motion, useReducedMotion } from "motion/react";
import { StarsDisplay } from "./Stars";
import type { Book } from "../lib/types";

function formatDate(ts: number): string {
  if (!ts) return "";
  return new Date(ts).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function BookRow({
  book,
  onOpen,
}: {
  book: Book;
  onOpen: () => void;
}) {
  const reduce = useReducedMotion();
  const read = book.status === "lido";

  return (
    <motion.button
      type="button"
      layout
      onClick={onOpen}
      aria-label={`Ver detalhes de ${book.title}`}
      className="group flex w-full items-baseline justify-between gap-6 border-b py-4 text-left transition-colors"
      style={{ borderColor: "var(--color-line)" }}
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-accent-soft)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      <div className="min-w-0 flex-1 px-1">
        <h3
          className="truncate text-[19px] leading-snug"
          style={{ fontFamily: "var(--font-display)", fontWeight: 600, color: "var(--color-ink)" }}
        >
          {book.title}
        </h3>
        <p className="mt-0.5 truncate text-[13.5px]" style={{ color: "var(--color-ink-mute)" }}>
          <span style={{ fontStyle: "italic" }}>{book.author}</span>
          <span aria-hidden> · </span>
          indicado por {book.addedBy}
          <span aria-hidden> · </span>
          {formatDate(book.createdAt)}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3 px-1">
        {read && book.rating > 0 && <StarsDisplay rating={book.rating} />}
        <span
          className="text-[12.5px] whitespace-nowrap"
          style={{
            color: read ? "var(--color-ink-soft)" : "var(--color-accent)",
            fontWeight: read ? 400 : 500,
          }}
        >
          {read ? "já li" : "quero ler"}
        </span>
      </div>
    </motion.button>
  );
}
