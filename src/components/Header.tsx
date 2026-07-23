import { SparkleIcon } from "./icons";

/*
  Bloco de marca no topo: gradiente roxo, logo do clube, sobretítulo e o nome
  do clube. O nome é só leitura aqui — quem troca é a organizadora, na área
  protegida por senha.
*/
export function Header({ clubName }: { clubName: string }) {
  return (
    <header
      className="relative overflow-hidden px-6 pb-9 pt-8 text-center"
      style={{
        background: "var(--gradient-brand)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-brand)",
      }}
    >
      <SparkleIcon
        aria-hidden
        width={22}
        height={22}
        className="absolute left-6 top-6"
        style={{ color: "#fff", opacity: 0.35 }}
      />
      <SparkleIcon
        aria-hidden
        width={28}
        height={28}
        className="absolute right-7 top-7"
        style={{ color: "#fff", opacity: 0.5 }}
      />

      <img
        src="/logo.png"
        alt=""
        aria-hidden
        width={72}
        height={72}
        className="mx-auto block h-[72px] w-[72px] object-cover"
        style={{
          borderRadius: 20,
          border: "1px solid oklch(1 0 0 / 0.35)",
          boxShadow: "0 8px 20px -8px oklch(0.3 0.1 310 / 0.6)",
        }}
      />

      <p
        className="mt-5 text-[11px] font-medium uppercase"
        style={{ color: "oklch(1 0 0 / 0.75)", letterSpacing: "0.28em" }}
      >
        Book Club
      </p>

      <h1
        className="mx-auto mt-1.5 max-w-[9ch] text-[32px] leading-[1.1] sm:text-[38px]"
        style={{ color: "#fff", fontWeight: 700, letterSpacing: "-0.02em" }}
      >
        {clubName}
      </h1>
    </header>
  );
}
