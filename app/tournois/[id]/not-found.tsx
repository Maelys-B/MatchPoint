import Link from "next/link";

export default function TournamentNotFound() {
    return (
        <section className="page-container flex flex-col items-center gap-4 pt-10 pb-16 text-center md:pt-16 md:pb-24">
            <h1 className="font-display text-[28px] leading-[1.1] font-bold text-ink md:text-4xl">Let ! Ce tournoi est introuvable</h1>
            <p className="max-w-md text-sm text-muted md:text-base">
                Aucun tournoi ne correspond à cette adresse. Retrouvez-le depuis le calendrier.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
                <Link
                    href="/tournois"
                    className="flex min-h-11 items-center rounded-full bg-brand-deep px-5 font-display font-semibold text-white hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Tournois à venir
                </Link>
                <Link
                    href="/tournois?vue=passes"
                    className="flex min-h-11 items-center rounded-full bg-white px-5 font-display font-semibold text-brand-deep hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Tournois passés
                </Link>
            </div>
        </section>
    );
}
