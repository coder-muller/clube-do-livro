import { forwardRef } from "react";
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

/* Com AnimatePresence em popLayout a ref precisa chegar ao elemento animado. */
export const BookRow = forwardRef<
  HTMLButtonElement,
  { book: Book; onOpen: () => void; nowReading?: boolean }
>(function BookRow({ book, onOpen, nowReading = false }, ref) {
  const reduce = useReducedMotion();
  const read = book.status === "lido";

  return (
    <motion.button
      ref={ref}
      type="button"
      layout
      onClick={onOpen}
      aria-label={`Ver detalhes de ${book.title}`}
      className="card w-full px-5 py-4 text-left transition-shadow"
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "var(--shadow-raised)")}
      onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "var(--shadow-card)")}
    >
      {nowReading && (
        <span
          className="mb-2 inline-block px-3 py-1 text-[10.5px] font-semibold uppercase"
          style={{
            background: "var(--gradient-brand)",
            color: "#fff",
            borderRadius: "var(--radius-pill)",
            letterSpacing: "0.1em",
          }}
        >
          Lendo agora
        </span>
      )}

      <div className="flex items-start justify-between gap-3">
        <h3
          className="min-w-0 flex-1 text-[17px] leading-snug"
          style={{ fontWeight: 600, color: "var(--color-ink)" }}
        >
          {book.title}
        </h3>
        <span
          className="shrink-0 px-3 py-1 text-[11.5px] font-medium whitespace-nowrap"
          style={{
            borderRadius: "var(--radius-pill)",
            background: read ? "var(--color-accent-soft)" : "var(--color-surface-soft)",
            color: read ? "var(--color-accent)" : "var(--color-ink-soft)",
          }}
        >
          {read ? "já li" : "quero ler"}
        </span>
      </div>

      <p className="mt-1 text-[13px]" style={{ color: "var(--color-ink-mute)" }}>
        {book.author}
        <span aria-hidden> · </span>
        indicado por {book.addedBy}
      </p>

      <div className="mt-3 flex items-center justify-between gap-3">
        {read && book.rating > 0 ? (
          <StarsDisplay rating={book.rating} />
        ) : (
          <span />
        )}
        <span className="text-[12px]" style={{ color: "var(--color-ink-mute)" }}>
          {formatDate(book.createdAt)}
        </span>
      </div>
    </motion.button>
  );
});
