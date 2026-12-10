import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";

export function Logo({ locale, height = 44 }: { locale: Locale; height?: number }) {
  return (
    <Link href={`/${locale}`} aria-label="Inzerv" className="inline-flex shrink-0 items-center gap-2.5">
      <Image
        src="/brand/app-icon.jpg"
        alt=""
        width={height}
        height={height}
        priority
        className="shrink-0 rounded-xl"
        style={{ height, width: height }}
      />
      <span className="text-2xl font-semibold tracking-tight text-white">Inzerv</span>
    </Link>
  );
}
