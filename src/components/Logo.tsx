import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";

export function Logo({ locale, height = 44 }: { locale: Locale; height?: number }) {
  return (
    <Link href={`/${locale}`} aria-label="Inzerv" className="inline-flex shrink-0 items-center gap-2.5">
      <span
        className="inline-flex shrink-0 overflow-hidden rounded-lg"
        style={{ height, width: height, background: "#062544" }}
      >
        <Image
          src="/logo_icon.jpg"
          alt=""
          width={height}
          height={height}
          priority
          style={{ height, width: height, display: "block" }}
        />
      </span>
      <span className="text-2xl font-semibold tracking-tight text-white">Inzerv</span>
    </Link>
  );
}
