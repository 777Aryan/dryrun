import Link from "next/link";
export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 text-[23px] font-semibold tracking-[-.065em]"
      aria-label="Dryrun home"
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        aria-hidden
        fill="var(--primary)"
      >
        <path d="M1 4h9l9 12-9 12H1l9-12z" />
        <path d="M14 4h8l9 12-9 12h-8l9-12z" />
      </svg>
      Dryrun
    </Link>
  );
}
