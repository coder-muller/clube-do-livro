import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { CloseIcon } from "./icons";

/*
  Casca de modal: overlay roxo translúcido e painel branco com canto generoso.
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
      style={{ background: "oklch(0.32 0.08 312 / 0.38)", backdropFilter: "blur(2px)" }}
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
        className="relative w-full overflow-y-auto p-7"
        style={{
          maxWidth,
          maxHeight: "88dvh",
          background: "var(--color-surface)",
          color: "var(--color-ink)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-raised)",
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
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center transition-colors"
          style={{ color: "var(--color-ink-mute)", borderRadius: "var(--radius-pill)" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--color-accent-soft)";
            e.currentTarget.style.color = "var(--color-accent)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--color-ink-mute)";
          }}
        >
          <CloseIcon width={17} height={17} />
        </button>
        {children}
      </motion.div>
    </motion.div>
  );
}
