import { AnimatePresence } from "motion/react";
import { BookRow } from "./BookRow";
import type { Book } from "../lib/types";

export function BookList({
  books,
  onOpen,
  nowReadingTitle,
}: {
  books: Book[];
  onOpen: (id: string) => void;
  /* O livro da enquete é guardado por texto, então o casamento é pelo título. */
  nowReadingTitle: string | null;
}) {
  const reading = nowReadingTitle?.trim().toLowerCase() ?? null;

  return (
    <div className="flex flex-col gap-3">
      <AnimatePresence initial={false} mode="popLayout">
        {books.map((book) => (
          <BookRow
            key={book.id}
            book={book}
            nowReading={!!reading && book.title.trim().toLowerCase() === reading}
            onOpen={() => onOpen(book.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
