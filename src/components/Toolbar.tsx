import { PlusIcon, SearchIcon } from "./icons";

export type Filter = "all" | "quero-ler" | "lido";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "quero-ler", label: "Quero ler" },
  { key: "lido", label: "Já li" },
];

/*
  Busca em cápsula branca, filtros em pílula e o botão de indicar logo abaixo
  (só quando já existe alguma indicação — com a estante vazia o convite fica
  no próprio estado vazio).
*/
export function Toolbar({
  search,
  onSearch,
  filter,
  onFilter,
  onAdd,
  showAdd,
}: {
  search: string;
  onSearch: (v: string) => void;
  filter: Filter;
  onFilter: (f: Filter) => void;
  onAdd: () => void;
  showAdd: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <SearchIcon
          className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2"
          width={17}
          height={17}
          style={{ color: "var(--color-accent)" }}
        />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Buscar por título, autora ou quem indicou"
          aria-label="Buscar livros"
          className="field"
          style={{
            paddingLeft: 48,
            borderRadius: "var(--radius-pill)",
            borderColor: "transparent",
            boxShadow: "var(--shadow-card)",
          }}
        />
      </div>

      <nav className="flex flex-wrap items-center gap-2" aria-label="Filtrar livros">
        {FILTERS.map(({ key, label }) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onFilter(key)}
              aria-pressed={active}
              className="px-4 py-2 text-[13px] font-medium transition-colors"
              style={{
                borderRadius: "var(--radius-pill)",
                background: active ? "var(--gradient-brand)" : "var(--color-surface)",
                color: active ? "#fff" : "var(--color-accent)",
                boxShadow: active ? "var(--shadow-brand)" : "var(--shadow-card)",
              }}
            >
              {label}
            </button>
          );
        })}
      </nav>

      {showAdd && (
        <button type="button" onClick={onAdd} className="btn-brand mt-1 w-full">
          <PlusIcon width={18} height={18} />
          Indicar livro
        </button>
      )}
    </div>
  );
}
