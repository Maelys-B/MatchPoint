import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-brand-soft text-brand-deep">
      <div className="page-container flex flex-col gap-2 py-10">
        <p className="font-display text-2xl font-bold">MatchPoint</p>
        <p className="text-sm text-ink/70">Le jeu. Les chiffres. Les histoires.</p>
        <p className="text-xs text-ink/60">
          Édition démo · Données : ESPN, AcesAPI · Photos : ESPN
        </p>
        <Link href="/credits" className="text-sm hover:underline">
          Crédits API
        </Link>
        <Link href="/mystere" className="text-sm font-bold hover:underline">
          Le joueur mystère ↗
        </Link>
      </div>
    </footer>
  );
}
