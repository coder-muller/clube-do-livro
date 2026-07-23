/*
  WhatsApp: guardamos só dígitos (é a chave que substitui a resposta antiga),
  mas mostramos com máscara brasileira enquanto a pessoa digita.
*/

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "").slice(0, 11);
}

/** (51) 99999-1111 — aceita 10 ou 11 dígitos e formata parcial. */
export function formatPhone(value: string): string {
  const d = onlyDigits(value);
  if (d.length <= 2) return d;
  const ddd = `(${d.slice(0, 2)})`;
  const rest = d.slice(2);
  if (rest.length <= 4) return `${ddd} ${rest}`;
  const cut = rest.length > 8 ? 5 : 4;
  return `${ddd} ${rest.slice(0, cut)}-${rest.slice(cut)}`;
}

export function isValidPhone(value: string): boolean {
  const d = onlyDigits(value);
  return d.length === 10 || d.length === 11;
}
