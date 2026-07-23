import { useEffect, useState } from "react";
import { EmptyState } from "../components/EmptyState";
import { Field } from "../components/Field";
import { PollProgress } from "../components/PollProgress";
import { SparkleIcon } from "../components/icons";
import { formatPhone, isValidPhone, onlyDigits } from "../lib/phone";
import { loadVisitor, saveVisitor } from "../lib/local";
import { submitResponse } from "../lib/poll";
import type { Poll } from "../lib/types";

/*
  Aba pública da enquete. A pessoa diz o nome, o WhatsApp e em que ponto da
  leitura está. O WhatsApp é a identidade: responder de novo com o mesmo
  número substitui a resposta anterior, e o navegador guarda os dados para o
  formulário já voltar preenchido.
*/
export function EnqueteTab({
  poll,
  loading,
  onRefresh,
  showToast,
}: {
  poll: Poll | null;
  loading: boolean;
  onRefresh: () => void;
  showToast: (msg: string) => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [choice, setChoice] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [sending, setSending] = useState(false);

  // Volta preenchido: nome e telefone sempre; a faixa só se for a mesma rodada.
  useEffect(() => {
    const saved = loadVisitor();
    if (!saved) return;
    setName(saved.name);
    setPhone(formatPhone(saved.phone));
    if (poll && saved.pollId === poll.id && saved.optionId) {
      const stillThere = poll.options.some((o) => o.id === saved.optionId);
      if (stillThere) {
        setChoice(saved.optionId);
        setAnswered(true);
      }
    }
  }, [poll]);

  if (loading) {
    return (
      <p className="py-16 text-center text-[14px]" style={{ color: "var(--color-ink-mute)" }}>
        Carregando a enquete…
      </p>
    );
  }

  if (!poll) {
    return (
      <EmptyState
        message="Nenhuma leitura em andamento"
        hint="Assim que a organizadora abrir a próxima enquete, ela aparece aqui."
        icon={SparkleIcon}
      />
    );
  }

  const canSend = name.trim().length > 0 && isValidPhone(phone) && !!choice;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSend || sending || !poll || !choice) return;
    setSending(true);
    try {
      await submitResponse(name.trim(), onlyDigits(phone), choice);
      saveVisitor({
        name: name.trim(),
        phone: onlyDigits(phone),
        optionId: choice,
        pollId: poll.id,
      });
      setAnswered(true);
      showToast(answered ? "Resposta atualizada." : "Resposta enviada.");
      onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Não foi possível enviar.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <section
        className="relative overflow-hidden px-6 py-6"
        style={{
          background: "var(--gradient-brand)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-brand)",
        }}
      >
        <SparkleIcon
          aria-hidden
          width={24}
          height={24}
          className="absolute right-6 top-5"
          style={{ color: "#fff", opacity: 0.45 }}
        />
        <p
          className="text-[10.5px] font-medium uppercase"
          style={{ color: "oklch(1 0 0 / 0.8)", letterSpacing: "0.22em" }}
        >
          Lendo agora
        </p>
        <h2
          className="mt-1.5 pr-8 text-[26px] leading-[1.15]"
          style={{ color: "#fff", fontWeight: 700, letterSpacing: "-0.02em" }}
        >
          {poll.bookTitle}
        </h2>
        {poll.bookAuthor && (
          <p className="mt-1 text-[14px]" style={{ color: "oklch(1 0 0 / 0.85)" }}>
            {poll.bookAuthor}
          </p>
        )}
      </section>

      <form className="card mt-4 px-5 py-6" onSubmit={handleSubmit}>
        <h2 className="text-[16px]" style={{ fontWeight: 700, color: "var(--color-accent)" }}>
          Em que ponto você está?
        </h2>

        <div className="mt-4 flex flex-col gap-4">
          <Field label="Seu nome" htmlFor="pollName">
            <input
              id="pollName"
              className="field"
              value={name}
              maxLength={40}
              autoComplete="name"
              placeholder="Como o grupo te chama"
              onChange={(e) => setName(e.target.value)}
            />
          </Field>

          <Field label="Seu WhatsApp" htmlFor="pollPhone">
            <input
              id="pollPhone"
              className="field"
              value={phone}
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="(51) 99999-1111"
              onChange={(e) => setPhone(formatPhone(e.target.value))}
            />
          </Field>
        </div>

        <p className="mt-2 text-[12px]" style={{ color: "var(--color-ink-mute)" }}>
          O número serve só para identificar sua resposta — ninguém do grupo vê.
        </p>

        <fieldset className="mt-5 border-0 p-0">
          <legend className="sr-only">Faixa de progresso</legend>
          <div className="flex flex-col gap-2">
            {poll.options.map((o) => {
              const active = choice === o.id;
              return (
                <label
                  key={o.id}
                  className="flex cursor-pointer items-center gap-3 px-4 py-3.5 transition-colors"
                  style={{
                    borderRadius: "var(--radius-pill)",
                    background: active ? "var(--gradient-brand)" : "var(--color-surface)",
                    border: `1px solid ${active ? "transparent" : "var(--color-line-strong)"}`,
                    boxShadow: active ? "var(--shadow-brand)" : "none",
                    color: active ? "#fff" : "var(--color-ink)",
                  }}
                >
                  <input
                    type="radio"
                    name="faixa"
                    value={o.id}
                    checked={active}
                    onChange={() => setChoice(o.id)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className="grid h-5 w-5 shrink-0 place-items-center"
                    style={{
                      borderRadius: "var(--radius-pill)",
                      border: `2px solid ${active ? "#fff" : "var(--color-line-strong)"}`,
                    }}
                  >
                    {active && (
                      <span
                        className="h-2 w-2"
                        style={{ background: "#fff", borderRadius: "var(--radius-pill)" }}
                      />
                    )}
                  </span>
                  <span className="text-[14.5px]" style={{ fontWeight: active ? 600 : 400 }}>
                    {o.label}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <button type="submit" disabled={!canSend || sending} className="btn-brand mt-5 w-full">
          {sending
            ? "Enviando..."
            : answered
              ? "Atualizar minha resposta"
              : "Enviar minha resposta"}
        </button>

        {answered && (
          <p className="mt-3 text-center text-[12.5px]" style={{ color: "var(--color-ink-mute)" }}>
            Você já respondeu esta rodada. Marcar outra faixa substitui a resposta anterior.
          </p>
        )}
      </form>

      <div className="mt-4">
        <PollProgress
          options={poll.options}
          total={poll.totalResponses}
          highlightId={answered ? choice : null}
        />
      </div>
    </>
  );
}
