/*
  Mostrado quando as variáveis do Supabase ainda não foram preenchidas.
  Evita a tela quebrar e lembra o próximo passo.
*/
export function SetupNotice() {
  return (
    <div
      className="mt-8 p-6"
      style={{
        background: "var(--color-surface)",
        border: "1px solid var(--color-line-strong)",
        borderRadius: "var(--radius-md)",
      }}
    >
      <h2
        className="text-[18px]"
        style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}
      >
        Falta conectar o Supabase
      </h2>
      <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--color-ink-soft)" }}>
        Preencha <code className="rounded px-1" style={{ background: "var(--color-paper)" }}>VITE_SUPABASE_URL</code> e{" "}
        <code className="rounded px-1" style={{ background: "var(--color-paper)" }}>VITE_SUPABASE_ANON_KEY</code>{" "}
        no arquivo <code className="rounded px-1" style={{ background: "var(--color-paper)" }}>.env.local</code>{" "}
        (localmente) ou nas variáveis de ambiente da Vercel, e recarregue a página.
        O passo a passo está no <code className="rounded px-1" style={{ background: "var(--color-paper)" }}>README.md</code>.
      </p>
    </div>
  );
}
