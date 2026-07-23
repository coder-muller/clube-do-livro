import { useEffect, useRef } from "react";
import { BrandMark } from "./BrandMark";
import { PlusIcon } from "./icons";

export function Header({
  clubName,
  onClubNameCommit,
  onAdd,
}: {
  clubName: string;
  onClubNameCommit: (name: string) => void;
  onAdd: () => void;
}) {
  const nameRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (nameRef.current && nameRef.current.textContent !== clubName) {
      nameRef.current.textContent = clubName;
    }
  }, [clubName]);

  return (
    <header className="flex flex-wrap items-start justify-between gap-4 pt-12 pb-6">
      <div className="flex items-start gap-3.5">
        <BrandMark size={36} />
        <div>
          <h1
            ref={nameRef}
            contentEditable
            suppressContentEditableWarning
            spellCheck={false}
            role="textbox"
            aria-label="Nome do clube (clique para editar)"
            className="m-0 cursor-text text-[26px] leading-[1.15] outline-none sm:text-[30px]"
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 600,
              letterSpacing: "-0.015em",
              color: "var(--color-ink)",
            }}
            onBlur={(e) => onClubNameCommit(e.currentTarget.textContent ?? "")}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
          >
            {clubName}
          </h1>
          <p className="mt-1 text-[13.5px]" style={{ color: "var(--color-ink-mute)" }}>
            as indicações de leitura do nosso grupo
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onAdd}
        className="mt-1 inline-flex items-center gap-1.5 text-[14px] font-medium transition-colors"
        style={{
          background: "var(--color-accent)",
          color: "var(--color-surface)",
          padding: "8px 14px",
          borderRadius: "var(--radius-sm)",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--color-accent-strong)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "var(--color-accent)")}
      >
        <PlusIcon width={16} height={16} />
        Novo livro
      </button>
    </header>
  );
}
