import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Toolbar, type Filter } from "../components/Toolbar";
import { BookList } from "../components/BookList";
import { EmptyState } from "../components/EmptyState";
import { BookFormModal } from "../components/BookFormModal";
import { BookDetailModal } from "../components/BookDetailModal";
import type { Book, BookDraft } from "../lib/types";
import { createBook, deleteBook as apiDeleteBook, updateBook } from "../lib/api";

/*
  Aba Indicações — a estante do grupo. Recebe os livros já carregados pelo App
  e cuida só da interação (buscar, filtrar, criar, avaliar, remover).
*/
export function IndicacoesTab({
  books,
  loading,
  loadError,
  nowReadingTitle,
  onChanged,
  onRefresh,
  showToast,
}: {
  books: Book[];
  loading: boolean;
  loadError: boolean;
  nowReadingTitle: string | null;
  onChanged: (next: (prev: Book[]) => Book[]) => void;
  onRefresh: () => void;
  showToast: (msg: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const rememberedName = useRef("");

  const detailBook = useMemo(
    () => books.find((b) => b.id === detailId) ?? null,
    [books, detailId],
  );

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((b) => {
      if (filter !== "all" && b.status !== filter) return false;
      if (q) {
        const hay = `${b.title} ${b.author} ${b.addedBy}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [books, filter, search]);

  const openAdd = useCallback(() => {
    setEditing(null);
    setFormOpen(true);
  }, []);

  const openEdit = useCallback((book: Book) => {
    setDetailId(null);
    setEditing(book);
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    setFormOpen(false);
    setEditing(null);
  }, []);

  const submitForm = useCallback(
    async (draft: BookDraft) => {
      rememberedName.current = draft.addedBy;
      try {
        if (editing) {
          const updated = await updateBook(editing.id, draft);
          onChanged((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
          showToast("Livro atualizado.");
        } else {
          const created = await createBook(draft);
          onChanged((prev) => [created, ...prev.filter((b) => b.id !== created.id)]);
          showToast("Livro adicionado à estante.");
        }
        closeForm();
      } catch {
        showToast("Não foi possível salvar. Tente novamente.");
      }
    },
    [editing, showToast, closeForm, onChanged],
  );

  const rateBook = useCallback(
    async (id: string, rating: number) => {
      onChanged((prev) => prev.map((b) => (b.id === id ? { ...b, rating } : b)));
      try {
        await updateBook(id, { rating });
      } catch {
        showToast("Não foi possível salvar a avaliação.");
        onRefresh();
      }
    },
    [showToast, onRefresh, onChanged],
  );

  const toggleStatus = useCallback(
    async (book: Book) => {
      const status = book.status === "lido" ? "quero-ler" : "lido";
      const rating = status === "quero-ler" ? 0 : book.rating;
      onChanged((prev) =>
        prev.map((b) => (b.id === book.id ? { ...b, status, rating } : b)),
      );
      try {
        await updateBook(book.id, { status, rating });
      } catch {
        showToast("Não foi possível atualizar o status.");
        onRefresh();
      }
    },
    [showToast, onRefresh, onChanged],
  );

  const deleteBook = useCallback(
    async (book: Book) => {
      const ok = window.confirm(
        `Remover "${book.title}" da estante? Essa ação não pode ser desfeita.`,
      );
      if (!ok) return;
      onChanged((prev) => prev.filter((b) => b.id !== book.id));
      setDetailId(null);
      try {
        await apiDeleteBook(book.id);
        showToast("Livro removido.");
      } catch {
        showToast("Não foi possível remover o livro.");
        onRefresh();
      }
    },
    [showToast, onRefresh, onChanged],
  );

  const emptyMessage =
    books.length === 0
      ? "A lista ainda está vazia"
      : "Nenhum livro encontrado por aqui";

  return (
    <>
      <Toolbar
        search={search}
        onSearch={setSearch}
        filter={filter}
        onFilter={setFilter}
        onAdd={openAdd}
        showAdd={books.length > 0}
      />

      <div className="mt-5 min-h-[30dvh]">
        {loading ? (
          <p className="py-16 text-center text-[14px]" style={{ color: "var(--color-ink-mute)" }}>
            Carregando a estante…
          </p>
        ) : loadError ? (
          <p className="py-16 text-center text-[14px]" style={{ color: "var(--color-ink-mute)" }}>
            Não foi possível carregar a estante. Confira a conexão com o Supabase e recarregue.
          </p>
        ) : filteredBooks.length === 0 ? (
          <EmptyState
            message={emptyMessage}
            hint={
              books.length === 0
                ? "Seja a primeira a indicar uma leitura!"
                : "Tente outra busca ou outro filtro."
            }
            actionLabel={books.length === 0 ? "Indicar livro" : undefined}
            onAction={openAdd}
          />
        ) : (
          <BookList
            books={filteredBooks}
            onOpen={(id) => setDetailId(id)}
            nowReadingTitle={nowReadingTitle}
          />
        )}
      </div>

      <AnimatePresence>
        {formOpen && (
          <BookFormModal
            key="form"
            editing={editing}
            rememberedName={rememberedName.current}
            onClose={closeForm}
            onSubmit={submitForm}
          />
        )}
        {detailBook && (
          <BookDetailModal
            key="detail"
            book={detailBook}
            onClose={() => setDetailId(null)}
            onRate={(r) => rateBook(detailBook.id, r)}
            onToggleStatus={() => toggleStatus(detailBook)}
            onEdit={() => openEdit(detailBook)}
            onDelete={() => deleteBook(detailBook)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
