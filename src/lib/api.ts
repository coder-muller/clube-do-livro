import { supabase } from "./supabase";
import type { Book, BookDraft } from "./types";

/*
  Acesso a dados (Supabase). Tabelas:
    books(id uuid, title, author, added_by, note, status, rating, created_at)
    settings(key text pk, value text)
  O nome do clube vive em settings sob a chave "club_name".
*/

const CLUB_NAME_KEY = "club_name";
export const DEFAULT_CLUB_NAME = "Nosso Clube de Leitura";

interface BookRow {
  id: string;
  title: string;
  author: string;
  added_by: string;
  note: string | null;
  status: Book["status"];
  rating: number | null;
  created_at: string;
}

function fromRow(r: BookRow): Book {
  return {
    id: r.id,
    title: r.title,
    author: r.author,
    addedBy: r.added_by,
    note: r.note ?? "",
    status: r.status,
    rating: r.rating ?? 0,
    createdAt: new Date(r.created_at).getTime(),
  };
}

function must() {
  if (!supabase) throw new Error("Supabase não configurado.");
  return supabase;
}

/* ---------------- books ---------------- */

export async function fetchBooks(): Promise<Book[]> {
  const { data, error } = await must()
    .from("books")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as BookRow[]).map(fromRow);
}

export async function createBook(draft: BookDraft): Promise<Book> {
  const { data, error } = await must()
    .from("books")
    .insert({
      title: draft.title,
      author: draft.author,
      added_by: draft.addedBy,
      note: draft.note,
      status: draft.status,
      rating: draft.rating,
    })
    .select()
    .single();
  if (error) throw error;
  return fromRow(data as BookRow);
}

export async function updateBook(
  id: string,
  patch: Partial<BookDraft>,
): Promise<Book> {
  const row: Record<string, unknown> = {};
  if (patch.title !== undefined) row.title = patch.title;
  if (patch.author !== undefined) row.author = patch.author;
  if (patch.addedBy !== undefined) row.added_by = patch.addedBy;
  if (patch.note !== undefined) row.note = patch.note;
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.rating !== undefined) row.rating = patch.rating;

  const { data, error } = await must()
    .from("books")
    .update(row)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return fromRow(data as BookRow);
}

export async function deleteBook(id: string): Promise<void> {
  const { error } = await must().from("books").delete().eq("id", id);
  if (error) throw error;
}

/* ---------------- settings (club name) ---------------- */

export async function fetchClubName(): Promise<string> {
  const { data, error } = await must()
    .from("settings")
    .select("value")
    .eq("key", CLUB_NAME_KEY)
    .maybeSingle();
  if (error) throw error;
  return data?.value?.trim() || DEFAULT_CLUB_NAME;
}

export async function saveClubName(name: string): Promise<void> {
  const value = name.trim() || DEFAULT_CLUB_NAME;
  const { error } = await must()
    .from("settings")
    .upsert({ key: CLUB_NAME_KEY, value }, { onConflict: "key" });
  if (error) throw error;
}

/* ---------------- realtime ---------------- */

/** Assina mudanças em books e settings; chama onChange a cada evento. */
export function subscribeToChanges(onChange: () => void): () => void {
  const client = supabase;
  if (!client) return () => {};

  const channel = client
    .channel("estante-changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "books" },
      onChange,
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "settings" },
      onChange,
    )
    .subscribe();

  return () => {
    client.removeChannel(channel);
  };
}
