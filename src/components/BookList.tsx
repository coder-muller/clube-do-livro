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
    <div className="flex flex-col gap-3">
      <AnimatePresence initial={false} mode="popLayout">
        {books.map((book) => (
          <BookRow key={book.id} book={book} onOpen={() => onOpen(book.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}
