import { SearchIcon } from "./icons";

export type Filter = "all" | "quero-ler" | "lido";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "quero-ler", label: "Quero ler" },
  { key: "lido", label: "Já li" },
];

export function Toolbar({
  search,
  onSearch,
  filter,
  onFilter,
  count,
}: {
  search: string;
  onSearch: (v: string) => void;
  filter: Filter;
  onFilter: (f: Filter) => void;
  count: number;
}) {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-4 border-t py-3"
      style={{ borderColor: "var(--color-line)" }}
    >
      <nav className="flex items-center gap-5" aria-label="Filtrar livros">
        {FILTERS.map(({ key, label }) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onFilter(key)}
              className="relative -mb-px py-1 text-[14px] transition-colors"
              style={{
                color: active ? "var(--color-ink)" : "var(--color-ink-mute)",
                fontWeight: active ? 600 : 400,
              }}
            >
              {label}
              <span
                className="absolute inset-x-0 -bottom-[13px] h-[2px]"
                style={{ background: active ? "var(--color-accent)" : "transparent" }}
              />
            </button>
          );
        })}
        <span className="text-[13px]" style={{ color: "var(--color-ink-mute)" }}>
          {count} {count === 1 ? "livro" : "livros"}
        </span>
      </nav>

      <div className="relative w-full sm:w-64">
        <SearchIcon
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
          width={15}
          height={15}
          style={{ color: "var(--color-ink-mute)" }}
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Buscar..."
          aria-label="Buscar livros"
          className="w-full py-2 pl-9 pr-3 text-[14px] outline-none transition-colors"
          style={{
            background: "var(--color-surface)",
            color: "var(--color-ink)",
            border: "1px solid var(--color-line-strong)",
            borderRadius: "var(--radius-sm)",
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "var(--color-accent)")}
          onBlur={(e) => (e.currentTarget.style.borderColor = "var(--color-line-strong)")}
        />
      </div>
    </div>
  );
}
