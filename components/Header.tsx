import Link from "next/link";
import { Palette } from "lucide-react";
import CourtLines from "@/components/CourtLines";

export default function Header() {
  return (
    <header className="relative bg-brand-deep text-white">
      <CourtLines className="pointer-events-none absolute top-0 left-[41%] w-25 text-white/15 md:left-[58%] md:w-45" />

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

          <button
            type="button"
            aria-label="Choisir le thème"
            className="flex size-11 items-center justify-center rounded-full hover:bg-white/10"
          >
            <Palette aria-hidden="true" className="size-6" />
          </button>
        </div>
      </div>
    </header>
  );
}
