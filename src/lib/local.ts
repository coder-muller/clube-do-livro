/*
  O que fica guardado no navegador de quem abre o app.

  - visitante: nome e WhatsApp, para o formulário da enquete já vir preenchido
    na volta e a pessoa ver que está atualizando a resposta, não duplicando.
  - organizadora: a senha, para ela não redigitar a cada visita. Fica só no
    aparelho dela e sai no botão "sair"; quem pegar o celular destravado entra
    na área — foi a troca escolhida em favor da comodidade.
*/

const VISITOR_KEY = "bookclub:visitante";
const ORGANIZER_KEY = "bookclub:organizadora";

export interface VisitorIdentity {
  name: string;
  phone: string;
  optionId?: string;
  pollId?: string;
}

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* modo privativo ou armazenamento cheio: seguimos sem lembrar. */
  }
}

function remove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* idem */
  }
}

export function loadVisitor(): VisitorIdentity | null {
  return read<VisitorIdentity>(VISITOR_KEY);
}

export function saveVisitor(identity: VisitorIdentity): void {
  write(VISITOR_KEY, identity);
}

export function loadOrganizerPassword(): string | null {
  return read<string>(ORGANIZER_KEY);
}

export function saveOrganizerPassword(password: string): void {
  write(ORGANIZER_KEY, password);
}

export function forgetOrganizerPassword(): void {
  remove(ORGANIZER_KEY);
}
