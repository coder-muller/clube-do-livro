import { useCallback, useEffect, useRef, useState } from "react";
import { Header } from "./components/Header";
import { TabBar } from "./components/TabBar";
import { Footer } from "./components/Footer";
import { Toast } from "./components/Toast";
import { SetupNotice } from "./components/SetupNotice";
import { IndicacoesTab } from "./tabs/IndicacoesTab";
import { EnqueteTab } from "./tabs/EnqueteTab";
import { OrganizadoraTab } from "./tabs/OrganizadoraTab";
import { useTab } from "./lib/tabs";
import { isSupabaseConfigured } from "./lib/supabase";
import type { Book, Poll } from "./lib/types";
import {
  DEFAULT_CLUB_NAME,
  fetchBooks,
  fetchClubName,
  subscribeToChanges,
} from "./lib/api";
import { fetchActivePoll, subscribeToPoll } from "./lib/poll";

export default function App() {
  const [tab, setTab] = useTab();

  const [books, setBooks] = useState<Book[]>([]);
  const [poll, setPoll] = useState<Poll | null>(null);
  const [clubName, setClubName] = useState(DEFAULT_CLUB_NAME);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [loadError, setLoadError] = useState(false);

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
      const [list, name, active] = await Promise.all([
        fetchBooks(),
        fetchClubName(),
        fetchActivePoll(),
      ]);
      setBooks(list);
      setClubName(name);
      setPoll(active);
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
    const unsubShelf = subscribeToChanges(() => {
      void refresh();
    });
    const unsubPoll = subscribeToPoll(() => {
      void refresh();
    });
    return () => {
      active = false;
      unsubShelf();
      unsubPoll();
    };
  }, [refresh]);

  return (
    <div className="mx-auto max-w-[560px] px-4 pb-14 pt-6">
      <Header clubName={clubName} />
      <TabBar active={tab} onChange={setTab} />

      <main className="mt-5">
        {!isSupabaseConfigured ? (
          <SetupNotice />
        ) : tab === "indicacoes" ? (
          <IndicacoesTab
            books={books}
            loading={loading}
            loadError={loadError}
            nowReadingTitle={poll?.bookTitle ?? null}
            onChanged={setBooks}
            onRefresh={() => void refresh()}
            showToast={showToast}
          />
        ) : tab === "enquete" ? (
          <EnqueteTab
            poll={poll}
            loading={loading}
            onRefresh={() => void refresh()}
            showToast={showToast}
          />
        ) : tab === "organizadora" ? (
          <OrganizadoraTab
            poll={poll}
            books={books}
            clubName={clubName}
            onRefresh={() => void refresh()}
            showToast={showToast}
          />
        ) : null}
      </main>

      <Footer clubName={clubName} />
      <Toast message={toast} />
    </div>
  );
}
