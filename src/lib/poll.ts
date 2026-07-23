import { supabase } from "./supabase";
import type { ArchivedPoll, Poll, PollOption, PollResponse } from "./types";

/*
  Enquete de leitura.

  Leitura pública sai direto das tabelas polls / poll_options (o total por
  faixa é mantido por gatilho no banco). Tudo que escreve — e tudo que revela
  nome e telefone — passa por funções RPC que conferem a senha da organizadora
  dentro do Postgres. Ver supabase/schema.sql.
*/

function must() {
  if (!supabase) throw new Error("Supabase não configurado.");
  return supabase;
}

/** Mensagem que veio do `raise exception` do Postgres, já legível. */
function reason(error: { message?: string } | null, fallback: string): string {
  const msg = error?.message?.trim();
  return msg && !msg.startsWith("{") ? msg : fallback;
}

interface PollRow {
  id: string;
  book_title: string;
  book_author: string;
}

interface OptionRow {
  id: string;
  poll_id: string;
  label: string;
  position: number;
  total: number;
}

/* ---------------- leitura pública ---------------- */

/** A enquete aberta, ou null quando a organizadora ainda não abriu nenhuma. */
export async function fetchActivePoll(): Promise<Poll | null> {
  const client = must();

  const { data: poll, error } = await client
    .from("polls")
    .select("id, book_title, book_author")
    .eq("status", "ativa")
    .maybeSingle();
  if (error) throw error;
  if (!poll) return null;

  const row = poll as PollRow;
  const { data: options, error: optError } = await client
    .from("poll_options")
    .select("id, poll_id, label, position, total")
    .eq("poll_id", row.id)
    .order("position");
  if (optError) throw optError;

  const list: PollOption[] = (options as OptionRow[]).map((o) => ({
    id: o.id,
    label: o.label,
    position: o.position,
    total: o.total,
  }));

  return {
    id: row.id,
    bookTitle: row.book_title,
    bookAuthor: row.book_author,
    options: list,
    totalResponses: list.reduce((sum, o) => sum + o.total, 0),
  };
}

/** Envia (ou substitui, pelo mesmo WhatsApp) a resposta do visitante. */
export async function submitResponse(
  name: string,
  phone: string,
  optionId: string,
): Promise<void> {
  const { error } = await must().rpc("responder_enquete", {
    p_nome: name,
    p_telefone: phone,
    p_opcao: optionId,
  });
  if (error) throw new Error(reason(error, "Não foi possível enviar sua resposta."));
}

/** Assina mudanças na enquete e nos totais. */
export function subscribeToPoll(onChange: () => void): () => void {
  const client = supabase;
  if (!client) return () => {};

  const channel = client
    .channel("enquete-changes")
    .on("postgres_changes", { event: "*", schema: "public", table: "polls" }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "poll_options" }, onChange)
    .subscribe();

  return () => {
    client.removeChannel(channel);
  };
}

/* ---------------- organizadora ---------------- */

/** Já existe senha? Decide entre a tela de criar e a de entrar. */
export async function organizerHasPassword(): Promise<boolean> {
  const { data, error } = await must().rpc("organizadora_tem_senha");
  if (error) throw error;
  return Boolean(data);
}

export async function organizerSetPassword(password: string): Promise<void> {
  const { error } = await must().rpc("organizadora_definir_senha", { p_senha: password });
  if (error) throw new Error(reason(error, "Não foi possível criar a senha."));
}

/** true quando a senha confere. */
export async function organizerLogin(password: string): Promise<boolean> {
  const { data, error } = await must().rpc("organizadora_entrar", { p_senha: password });
  if (error) throw error;
  return Boolean(data);
}

export async function organizerChangePassword(
  current: string,
  next: string,
): Promise<void> {
  const { error } = await must().rpc("organizadora_trocar_senha", {
    p_senha: current,
    p_nova: next,
  });
  if (error) throw new Error(reason(error, "Não foi possível trocar a senha."));
}

/** Cria ou atualiza a enquete aberta. O banco recusa depois da 1ª resposta. */
export async function organizerSavePoll(
  password: string,
  bookTitle: string,
  bookAuthor: string,
  options: string[],
): Promise<void> {
  const { error } = await must().rpc("organizadora_salvar_enquete", {
    p_senha: password,
    p_titulo: bookTitle,
    p_autor: bookAuthor,
    p_opcoes: options,
  });
  if (error) throw new Error(reason(error, "Não foi possível salvar a enquete."));
}

/** Arquiva a rodada atual (as respostas ficam no histórico). */
export async function organizerNewRound(password: string): Promise<void> {
  const { error } = await must().rpc("organizadora_nova_rodada", { p_senha: password });
  if (error) throw new Error(reason(error, "Não foi possível começar a rodada nova."));
}

export async function organizerSaveClubName(
  password: string,
  name: string,
): Promise<string> {
  const { data, error } = await must().rpc("organizadora_salvar_nome_clube", {
    p_senha: password,
    p_nome: name,
  });
  if (error) throw new Error(reason(error, "Não foi possível salvar o nome do clube."));
  return data as string;
}

interface ResponseRow {
  nome: string;
  telefone: string;
  faixa: string;
  respondida: string;
}

/** Quem respondeu o quê, com telefone. Único lugar onde o número aparece. */
export async function organizerResponses(
  password: string,
  pollId?: string,
): Promise<PollResponse[]> {
  const { data, error } = await must().rpc("organizadora_respostas", {
    p_senha: password,
    p_poll_id: pollId ?? null,
  });
  if (error) throw new Error(reason(error, "Não foi possível carregar as respostas."));
  return (data as ResponseRow[]).map((r) => ({
    name: r.nome,
    phone: r.telefone,
    optionLabel: r.faixa,
    answeredAt: new Date(r.respondida).getTime(),
  }));
}

interface HistoryRow {
  id: string;
  book_title: string;
  book_author: string;
  archived_at: string;
  total: number;
  opcoes: { label: string; total: number }[];
}

/** Rodadas encerradas, da mais recente para a mais antiga. */
export async function organizerHistory(password: string): Promise<ArchivedPoll[]> {
  const { data, error } = await must().rpc("organizadora_historico", { p_senha: password });
  if (error) throw new Error(reason(error, "Não foi possível carregar o histórico."));
  return (data as HistoryRow[]).map((r) => ({
    id: r.id,
    bookTitle: r.book_title,
    bookAuthor: r.book_author,
    archivedAt: new Date(r.archived_at).getTime(),
    totalResponses: r.total,
    options: r.opcoes ?? [],
  }));
}
