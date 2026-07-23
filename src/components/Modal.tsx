import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { CloseIcon } from "./icons";

/*
  Casca de modal: overlay simples, painel branco com fio de 1px e sombra leve.
  Entrada discreta (fade + pequeno scale). Fecha no Esc / clique fora.
*/
export function Modal({
  onClose,
  labelledBy,
  children,
  maxWidth = 440,
}: {
  onClose: () => void;
  labelledBy?: string;
  children: ReactNode;
  maxWidth?: number;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => {
      const el = panelRef.current?.querySelector<HTMLElement>(
        "input, textarea, button, [tabindex]",
      );
      el?.focus();
    }, 30);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center p-5"
      style={{ background: "oklch(0.2 0.02 320 / 0.32)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="relative w-full overflow-y-auto p-6"
        style={{
          maxWidth,
          maxHeight: "88dvh",
          background: "var(--color-surface)",
          color: "var(--color-ink)",
          border: "1px solid var(--color-line)",
          borderRadius: "var(--radius-md)",
          boxShadow: "var(--shadow-modal)",
        }}
        initial={{ opacity: 0, scale: 0.98, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.99, y: 4 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
      >
        <button
          type="button"
          aria-label="Fechar"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 grid h-8 w-8 place-items-center transition-colors"
          style={{ color: "var(--color-ink-mute)", borderRadius: "var(--radius-xs)" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-paper)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <CloseIcon width={17} height={17} />
        </button>
        {children}
      </motion.div>
    </motion.div>
  );
}
