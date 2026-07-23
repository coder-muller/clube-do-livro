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

/* ---------------- enquete ---------------- */

export interface PollOption {
  id: string;
  label: string;
  position: number;
  /** Quantas pessoas marcaram esta faixa (mantido por gatilho no banco). */
  total: number;
}

/** A enquete aberta no momento. */
export interface Poll {
  id: string;
  bookTitle: string;
  bookAuthor: string;
  options: PollOption[];
  totalResponses: number;
}

/** Uma resposta com contato — só a organizadora enxerga. */
export interface PollResponse {
  name: string;
  phone: string;
  optionLabel: string;
  answeredAt: number;
}

/** Rodada encerrada, com o resultado final. */
export interface ArchivedPoll {
  id: string;
  bookTitle: string;
  bookAuthor: string;
  archivedAt: number;
  totalResponses: number;
  options: { label: string; total: number }[];
}
