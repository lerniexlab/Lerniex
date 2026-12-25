import Link from "next/link";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-2.5 font-bold tracking-tight">
      <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-border bg-[#eceae6] shadow-xs">
        <img
          src="/lernix/android-chrome-192x192.png"
          alt="Lerniex logo"
          className="h-full w-full scale-[1.28] object-cover"
        />
      </span>
      {!compact ? (
        <span className="whitespace-nowrap text-base font-bold tracking-tight">Lerniex</span>
      ) : null}
    </Link>
  );
}
