export function Footer({ clubName }: { clubName: string }) {
  return (
    <footer className="mt-10 text-center">
      <p className="m-0 text-[12.5px]" style={{ color: "var(--color-ink-mute)" }}>
        {clubName} Book Club · {new Date().getFullYear()} · feito com carinho
      </p>
    </footer>
  );
}
