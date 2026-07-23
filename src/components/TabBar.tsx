import { motion } from "motion/react";
import { BookmarkIcon, ChartIcon, CrownIcon } from "./icons";
import type { Tab } from "../lib/tabs";

const TABS: { key: Tab; label: string; Icon: typeof BookmarkIcon }[] = [
  { key: "indicacoes", label: "Indicações", Icon: BookmarkIcon },
  { key: "enquete", label: "Enquete", Icon: ChartIcon },
  { key: "organizadora", label: "Organizadora", Icon: CrownIcon },
];

/*
  Barra de abas: cápsula branca com a aba ativa em gradiente. A pílula ativa
  desliza entre as abas com layoutId.
*/
export function TabBar({
  active,
  onChange,
}: {
  active: Tab;
  onChange: (tab: Tab) => void;
}) {
  return (
    <nav
      aria-label="Seções do clube"
      className="mt-5 flex items-center gap-0.5 p-1.5"
      style={{
        background: "var(--color-surface)",
        borderRadius: "var(--radius-pill)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      {TABS.map(({ key, label, Icon }) => {
        const isActive = key === active;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            aria-current={isActive ? "page" : undefined}
            className="relative flex flex-auto items-center justify-center gap-1.5 px-1.5 py-3 text-[12px] font-medium transition-colors sm:gap-2 sm:px-2 sm:text-[13.5px]"
            style={{
              borderRadius: "var(--radius-pill)",
              color: isActive ? "#fff" : "var(--color-accent)",
            }}
          >
            {isActive && (
              <motion.span
                layoutId="tab-pill"
                aria-hidden
                className="absolute inset-0"
                style={{
                  background: "var(--gradient-brand)",
                  borderRadius: "var(--radius-pill)",
                  boxShadow: "var(--shadow-brand)",
                }}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <Icon width={15} height={15} className="relative shrink-0" />
            <span className="relative whitespace-nowrap">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
