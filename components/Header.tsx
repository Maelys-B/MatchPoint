import Link from "next/link";
import CourtLines from "@/components/CourtLines";
import ThemeMenu from "@/components/ThemeMenu";
import type { SlamTheme } from "@/lib/theme";

export default function Header({ autoTheme }: { autoTheme: SlamTheme }) {
  return (
    <header className="relative bg-brand-deep text-white">
      <CourtLines className="pointer-events-none absolute inset-y-0 left-[41%] h-full w-auto text-white/15 md:left-[58%]" />

      <a
        href="#contenu"
        className="sr-only rounded-full bg-ball px-4 py-2 font-semibold text-ink focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50"
      >
        Aller au contenu
      </a>

      <div className="page-container relative flex items-center justify-between py-6">
        <Link href="/" className="font-display text-2xl font-bold">
          MatchPoint
        </Link>

        <div className="flex items-center gap-4">
          <p className="hidden text-xs tracking-wide uppercase md:block">
            Le tennis, sous tous les angles.
          </p>
          <p className="text-xs tracking-wide uppercase md:hidden">ATP / WTA</p>

          <ThemeMenu autoTheme={autoTheme} />
        </div>
      </div>
    </header>
  );
}
