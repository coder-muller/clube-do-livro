import { useCallback, useEffect, useMemo, useState } from "react";
import { OrganizerGate } from "../components/OrganizerGate";
import { OrganizerPollForm } from "../components/OrganizerPollForm";
import { OrganizerHistory, OrganizerResponses } from "../components/OrganizerResponses";
import { Field } from "../components/Field";
import { CrownIcon } from "../components/icons";
import {
  forgetOrganizerPassword,
  loadOrganizerPassword,
  saveOrganizerPassword,
} from "../lib/local";
import {
  organizerHasPassword,
  organizerHistory,
  organizerLogin,
  organizerNewRound,
  organizerResponses,
  organizerSaveClubName,
  organizerSavePoll,
  organizerSetPassword,
} from "../lib/poll";
import type { ArchivedPoll, Book, Poll, PollResponse } from "../lib/types";

/*
  Área da organizadora. A senha destrava a tela e viaja em toda escrita: quem
  confere é o Postgres, então o app não guarda nenhum poder além dela.
*/
export function OrganizadoraTab({
  poll,
  books,
  clubName,
  onRefresh,
  showToast,
}: {
  poll: Poll | null;
  books: Book[];
  clubName: string;
  onRefresh: () => void;
  showToast: (msg: string) => void;
}) {
  const [checking, setChecking] = useState(true);
  const [hasPassword, setHasPassword] = useState(false);
  const [password, setPassword] = useState<string | null>(null);
  const [gateError, setGateError] = useState<string | null>(null);

  const [responses, setResponses] = useState<PollResponse[]>([]);
  const [history, setHistory] = useState<ArchivedPoll[]>([]);
  const [nameDraft, setNameDraft] = useState(clubName);
  const [savingName, setSavingName] = useState(false);

  /* ---------------- destravar ---------------- */
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const exists = await organizerHasPassword();
        if (!active) return;
        setHasPassword(exists);

        const saved = exists ? loadOrganizerPassword() : null;
        if (saved && (await organizerLogin(saved))) {
          if (active) setPassword(saved);
        } else if (saved) {
          forgetOrganizerPassword();
        }
      } catch {
        if (active) setGateError("Não foi possível falar com o servidor.");
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const unlock = useCallback(
    async (typed: string) => {
      setGateError(null);
      try {
        if (!hasPassword) {
          await organizerSetPassword(typed);
          setHasPassword(true);
        } else if (!(await organizerLogin(typed))) {
          setGateError("Senha incorreta.");
          return;
        }
        saveOrganizerPassword(typed);
        setPassword(typed);
      } catch (e) {
        setGateError(e instanceof Error ? e.message : "Não foi possível entrar.");
      }
    },
    [hasPassword],
  );

  function signOut() {
    forgetOrganizerPassword();
    setPassword(null);
    setResponses([]);
    setHistory([]);
  }

  /* ---------------- dados da área ---------------- */
  const loadPrivate = useCallback(async () => {
    if (!password) return;
    try {
      const [list, past] = await Promise.all([
        organizerResponses(password),
        organizerHistory(password),
      ]);
      setResponses(list);
      setHistory(past);
    } catch {
      showToast("Não foi possível carregar as respostas.");
    }
  }, [password, showToast]);

  useEffect(() => {
    void loadPrivate();
  }, [loadPrivate, poll]);

  useEffect(() => {
    setNameDraft(clubName);
  }, [clubName]);

  /* Sem rodada aberta, o formulário reaproveita a última rodada arquivada. */
  const prefill = useMemo(() => {
    const last = history[0];
    if (poll || !last) return null;
    return {
      bookTitle: last.bookTitle,
      bookAuthor: last.bookAuthor,
      options: last.options.map((o) => o.label),
    };
  }, [history, poll]);

  async function savePoll(title: string, author: string, options: string[]) {
    if (!password) return;
    try {
      await organizerSavePoll(password, title, author, options);
      showToast("Enquete salva.");
      onRefresh();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Não foi possível salvar.");
    }
  }

  async function newRound() {
    if (!password || !poll) return;
    const ok = window.confirm(
      `Arquivar a enquete de "${poll.bookTitle}" e começar uma rodada nova? ` +
        "As respostas atuais ficam guardadas no histórico.",
    );
    if (!ok) return;
    try {
      await organizerNewRound(password);
      showToast("Rodada nova aberta.");
      onRefresh();
      void loadPrivate();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Não foi possível arquivar.");
    }
  }

  async function saveName() {
    if (!password || savingName) return;
    setSavingName(true);
    try {
      await organizerSaveClubName(password, nameDraft);
      showToast("Nome do clube atualizado.");
      onRefresh();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Não foi possível salvar o nome.");
    } finally {
      setSavingName(false);
    }
  }

  /* ---------------- render ---------------- */
  if (checking) {
    return (
      <p className="py-16 text-center text-[14px]" style={{ color: "var(--color-ink-mute)" }}>
        Conferindo…
      </p>
    );
  }

  if (!password) {
    return <OrganizerGate hasPassword={hasPassword} onSubmit={unlock} error={gateError} />;
  }

  const locked = !!poll && poll.totalResponses > 0;

  return (
    <>
      <section
        className="flex items-center gap-4 px-5 py-4"
        style={{ background: "var(--color-accent-soft)", borderRadius: "var(--radius-lg)" }}
      >
        <div
          className="grid h-11 w-11 shrink-0 place-items-center"
          style={{ background: "var(--gradient-brand)", borderRadius: "var(--radius-pill)" }}
        >
          <CrownIcon width={20} height={20} style={{ color: "#fff" }} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px]" style={{ fontWeight: 700, color: "var(--color-accent)" }}>
            Área da organizadora
          </h2>
          <p className="text-[12.5px]" style={{ color: "var(--color-ink-soft)" }}>
            Defina a leitura e as faixas de progresso.
          </p>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="shrink-0 px-3 py-1.5 text-[12.5px] font-medium transition-colors"
          style={{
            color: "var(--color-accent)",
            border: "1px solid var(--color-accent-light)",
            borderRadius: "var(--radius-pill)",
          }}
        >
          Sair
        </button>
      </section>

      <div className="mt-4">
        <OrganizerPollForm
          poll={poll}
          prefill={prefill}
          books={books}
          locked={locked}
          onSave={savePoll}
          onNewRound={newRound}
        />
      </div>

      <OrganizerResponses responses={responses} />
      <OrganizerHistory polls={history} />

      <section className="card mt-4 px-5 py-6">
        <h2 className="text-[15px]" style={{ fontWeight: 700, color: "var(--color-accent)" }}>
          Nome do clube
        </h2>
        <p className="mt-2 text-[13.5px]" style={{ color: "var(--color-ink-mute)" }}>
          É o que aparece lá no topo, embaixo de “Book Club”.
        </p>
        <div className="mt-4 flex flex-col gap-3">
          <Field label="Nome" htmlFor="clubNameInput">
            <input
              id="clubNameInput"
              className="field"
              value={nameDraft}
              maxLength={40}
              onChange={(e) => setNameDraft(e.target.value)}
            />
          </Field>
          <button
            type="button"
            onClick={saveName}
            disabled={savingName || !nameDraft.trim() || nameDraft.trim() === clubName}
            className="btn-brand w-full"
          >
            {savingName ? "Salvando..." : "Salvar nome"}
          </button>
        </div>
      </section>
    </>
  );
}
