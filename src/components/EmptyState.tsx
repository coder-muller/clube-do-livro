import type { ComponentType, SVGProps } from "react";
import { OpenBookIcon, PlusIcon } from "./icons";

/*
  Estado vazio: cartão de borda tracejada com ícone, recado e, quando faz
  sentido, o convite para a primeira ação.
*/
export function EmptyState({
  message,
  hint,
  actionLabel,
  onAction,
  icon: Icon = OpenBookIcon,
}: {
  message: string;
  hint?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
}) {
  return (
    <div
      className="flex flex-col items-center px-6 py-12 text-center"
      style={{
        border: "1.5px dashed var(--color-line-strong)",
        borderRadius: "var(--radius-lg)",
        background: "oklch(1 0 0 / 0.5)",
      }}
    >
      <Icon width={36} height={36} style={{ color: "var(--color-accent-light)" }} />
      <p className="mt-4 text-[16px] font-semibold" style={{ color: "var(--color-accent)" }}>
        {message}
      </p>
      {hint && (
        <p className="mt-1.5 text-[13.5px]" style={{ color: "var(--color-ink-mute)" }}>
          {hint}
        </p>
      )}
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="btn-brand mt-6">
          <PlusIcon width={18} height={18} />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
