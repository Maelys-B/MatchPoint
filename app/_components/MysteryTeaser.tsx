import Link from "next/link";

export default function MysteryTeaser() {
    return (
        <section aria-labelledby="mystery-title" className="flex flex-col items-start gap-4 rounded-3xl bg-brand p-6 text-white md:flex-row md:items-center md:justify-between md:p-8">
            <div className="flex flex-col gap-2">
                <p className="text-[11px] font-bold text-ball uppercase">Défi du jour</p>
                <h2 id="mystery-title" className="font-display text-2xl font-bold md:text-[32px]">
                    Le joueur mystère
                </h2>
                <p className="text-[15px] text-white/85">Dix indices, dix essais : saurez-vous reconnaître le joueur du jour ?</p>
            </div>
            <Link
                href="/mystere"
                className="flex min-h-12 shrink-0 items-center rounded-full bg-ball px-6 font-display font-bold text-brand-deep transition-colors hover:bg-white"
            >
                Jouer ↗
            </Link>
        </section>
    );
}
