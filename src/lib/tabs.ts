import { useEffect, useState } from "react";

/*
  Navegação por hash (#/enquete). Sem biblioteca de rotas: dá para mandar o
  link de uma aba direto no grupo e a aba sobrevive ao recarregar a página.
*/

export const TABS = ["indicacoes", "enquete", "organizadora"] as const;
export type Tab = (typeof TABS)[number];

const DEFAULT_TAB: Tab = "indicacoes";

function readHash(): Tab {
  const raw = window.location.hash.replace(/^#\/?/, "").toLowerCase();
  return (TABS as readonly string[]).includes(raw) ? (raw as Tab) : DEFAULT_TAB;
}

export function useTab(): [Tab, (tab: Tab) => void] {
  const [tab, setTab] = useState<Tab>(readHash);

  useEffect(() => {
    const onHashChange = () => setTab(readHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = (next: Tab) => {
    setTab(next);
    if (readHash() !== next) window.location.hash = `/${next}`;
  };

  return [tab, navigate];
}
