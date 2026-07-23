import type { ReactNode } from "react";

/** Rótulo + campo, com o mesmo espaçamento em todos os formulários. */
export function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  const labelClass = "text-[13px] font-medium";
  const labelStyle = { color: "var(--color-ink-soft)" };

  return (
    <div className="flex flex-col gap-2">
      {/* Sem um campo único para apontar (grupo de botões), o rótulo é só texto. */}
      {htmlFor ? (
        <label className={labelClass} style={labelStyle} htmlFor={htmlFor}>
          {label}
        </label>
      ) : (
        <span className={labelClass} style={labelStyle}>
          {label}
        </span>
      )}
      {children}
    </div>
  );
}
