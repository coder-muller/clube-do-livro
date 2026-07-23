import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Header } from "./components/Header";
import { Toolbar, type Filter } from "./components/Toolbar";
import { BookList } from "./components/BookList";
import { EmptyState } from "./components/EmptyState";
import { Footer } from "./components/Footer";
import { BookFormModal } from "./components/BookFormModal";
import { BookDetailModal } from "./components/BookDetailModal";
import { Toast } from "./components/Toast";
import { SetupNotice } from "./components/SetupNotice";
import { isSupabaseConfigured } from "./lib/supabase";
import type { Book, BookDraft } from "./lib/types";
import {
  DEFAULT_CLUB_NAME,
  createBook,
  deleteBook as apiDeleteBook,
  fetchBooks,
  fetchClubName,
  saveClubName,
  subscribeToChanges,
  updateBook,
} from "./lib/api";

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [clubName, setClubName] = useState(DEFAULT_CLUB_NAME);
  const [rememberedName, setRememberedName] = useState("");
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [loadError, setLoadError] = useState(false);

  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number>(0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  /* ---------------- carregar + realtime ---------------- */
  const refresh = useCallback(async () => {
    try {
      const [list, name] = await Promise.all([fetchBooks(), fetchClubName()]);
      setBooks(list);
      setClubName(name);
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    (async () => {
      await refresh();
      if (active) setLoading(false);
    })();
    const unsub = subscribeToChanges(() => {
      void refresh();
    });
    return () => {
      active = false;
      unsub();
    };
  }, [refresh]);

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

  /* ---------------- nome do clube ---------------- */
  const commitClubName = useCallback(
    (raw: string) => {
      const name = raw.trim() || DEFAULT_CLUB_NAME;
      setClubName(name);
      saveClubName(name).catch(() => showToast("Não foi possível salvar o nome."));
    },
    [showToast],
  );

  /* ---------------- form ---------------- */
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
      setRememberedName(draft.addedBy);
      try {
        if (editing) {
          const updated = await updateBook(editing.id, draft);
          setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
          showToast("Livro atualizado.");
        } else {
          const created = await createBook(draft);
          setBooks((prev) => [created, ...prev.filter((b) => b.id !== created.id)]);
          showToast("Livro adicionado à estante.");
        }
        closeForm();
      } catch {
        showToast("Não foi possível salvar. Tente novamente.");
      }
    },
    [editing, showToast, closeForm],
  );

  /* ---------------- ações de detalhe ---------------- */
  const rateBook = useCallback(
    async (id: string, rating: number) => {
      setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, rating } : b)));
      try {
        await updateBook(id, { rating });
      } catch {
        showToast("Não foi possível salvar a avaliação.");
        void refresh();
      }
    },
    [showToast, refresh],
  );

  const toggleStatus = useCallback(
    async (book: Book) => {
      const status = book.status === "lido" ? "quero-ler" : "lido";
      const rating = status === "quero-ler" ? 0 : book.rating;
      setBooks((prev) =>
        prev.map((b) => (b.id === book.id ? { ...b, status, rating } : b)),
      );
      try {
        await updateBook(book.id, { status, rating });
      } catch {
        showToast("Não foi possível atualizar o status.");
        void refresh();
      }
    },
    [showToast, refresh],
  );

  const deleteBook = useCallback(
    async (book: Book) => {
      const ok = window.confirm(
        `Remover "${book.title}" da estante? Essa ação não pode ser desfeita.`,
      );
      if (!ok) return;
      setBooks((prev) => prev.filter((b) => b.id !== book.id));
      setDetailId(null);
      try {
        await apiDeleteBook(book.id);
        showToast("Livro removido.");
      } catch {
        showToast("Não foi possível remover o livro.");
        void refresh();
      }
    },
    [showToast, refresh],
  );

  const emptyMessage =
    books.length === 0
      ? "A estante ainda está vazia."
      : "Nenhum livro encontrado por aqui.";

  return (
    <div className="mx-auto max-w-[720px] px-5 pb-16">
      <Header clubName={clubName} onClubNameCommit={commitClubName} onAdd={openAdd} />

      {!isSupabaseConfigured ? (
        <SetupNotice />
      ) : (
        <>
          <Toolbar
            search={search}
            onSearch={setSearch}
            filter={filter}
            onFilter={setFilter}
            count={filteredBooks.length}
          />

          <main className="min-h-[40dvh]">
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
                showAction={books.length === 0}
                onAdd={openAdd}
              />
            ) : (
              <BookList books={filteredBooks} onOpen={(id) => setDetailId(id)} />
            )}
          </main>
        </>
      )}

      <Footer />

      <AnimatePresence>
        {formOpen && (
          <BookFormModal
            key="form"
            editing={editing}
            rememberedName={rememberedName}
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

      <Toast message={toast} />
    </div>
  );
}
