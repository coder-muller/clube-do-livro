export function EmptyState({
  message,
  showAction,
  onAdd,
}: {
  message: string;
  showAction: boolean;
  onAdd: () => void;
}) {
  return (
    <div className="py-20 text-center">
      <p
        className="text-[18px]"
        style={{ fontFamily: "var(--font-display)", color: "var(--color-ink-soft)" }}
      >
        {message}
      </p>
      {showAction && (
        <button
          type="button"
          onClick={onAdd}
          className="mt-4 text-[14px] font-medium underline underline-offset-4 transition-colors"
          style={{ color: "var(--color-accent)" }}
        >
          Adicionar o primeiro livro
        </button>
      )}
    </div>
  );
}
