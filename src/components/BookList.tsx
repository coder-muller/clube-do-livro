import { AnimatePresence } from "motion/react";
import { BookRow } from "./BookRow";
import type { Book } from "../lib/types";

export function BookList({
  books,
  onOpen,
}: {
  books: Book[];
  onOpen: (id: string) => void;
}) {
  return (
    <div className="border-t" style={{ borderColor: "var(--color-line)" }}>
      <AnimatePresence initial={false} mode="popLayout">
        {books.map((book) => (
          <BookRow key={book.id} book={book} onOpen={() => onOpen(book.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}
