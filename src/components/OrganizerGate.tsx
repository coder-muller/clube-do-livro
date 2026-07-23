import { useState } from "react";
import { Field } from "./Field";
import { LockIcon } from "./icons";

/*
  Porta da área protegida. Enquanto não existe senha no banco, a tela é de
  criar; depois disso, de entrar. A senha nunca fica no código: quem chega
  primeiro depois do deploy é quem define.
*/
export function OrganizerGate({
  hasPassword,
  onSubmit,
  error,
}: {
  hasPassword: boolean;
  onSubmit: (password: string) => Promise<void>;
  error: string | null;
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const creating = !hasPassword;
  const shown = localError ?? error;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setLocalError(null);

    if (creating) {
      if (password.length < 6) {
        setLocalError("A senha precisa ter pelo menos 6 caracteres.");
        return;
      }
      if (password !== confirm) {
        setLocalError("As duas senhas não são iguais.");
        return;
      }
    }

    setBusy(true);
    try {
      await onSubmit(password);
      setPassword("");
      setConfirm("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card px-6 py-8">
      <div
        className="mx-auto grid h-14 w-14 place-items-center"
        style={{ background: "var(--gradient-brand)", borderRadius: "var(--radius-pill)" }}
      >
        <LockIcon width={24} height={24} style={{ color: "#fff" }} />
      </div>

      <h2 className="mt-4 text-center text-[19px]" style={{ fontWeight: 700 }}>
        {creating ? "Criar a senha da organizadora" : "Área da organizadora"}
      </h2>
      <p
        className="mx-auto mt-2 max-w-[34ch] text-center text-[13.5px] leading-relaxed"
        style={{ color: "var(--color-ink-mute)" }}
      >
        {creating
          ? "Ainda não existe senha. Escolha uma agora — ela vai proteger a criação das enquetes."
          : "Digite a senha para definir a leitura e ver as respostas do grupo."}
      </p>

      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
        <Field label={creating ? "Nova senha" : "Senha"} htmlFor="senhaInput">
          <input
            id="senhaInput"
            type="password"
            className="field"
            value={password}
            autoComplete={creating ? "new-password" : "current-password"}
            placeholder="••••••••"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>

        {creating && (
          <Field label="Repita a senha" htmlFor="senhaConfirma">
            <input
              id="senhaConfirma"
              type="password"
              className="field"
              value={confirm}
              autoComplete="new-password"
              placeholder="••••••••"
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </Field>
        )}

        {shown && (
          <p className="text-[13px]" style={{ color: "var(--color-danger)" }} role="alert">
            {shown}
          </p>
        )}

        <button type="submit" disabled={busy || !password} className="btn-brand w-full">
          {busy ? "Um instante..." : creating ? "Criar senha" : "Entrar"}
        </button>
      </form>
    </div>
  );
}
