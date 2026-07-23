export type BookStatus = "quero-ler" | "lido";

export interface Book {
  id: string;
  title: string;
  author: string;
  addedBy: string;
  note: string;
  status: BookStatus;
  rating: number; // 0–5
  createdAt: number; // epoch ms
}

/** Campos editáveis (o que o formulário produz). */
export type BookDraft = Pick<
  Book,
  "title" | "author" | "addedBy" | "note" | "status" | "rating"
>;
