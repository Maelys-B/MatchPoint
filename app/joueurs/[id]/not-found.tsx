import Link from "next/link";

export default function PlayerNotFound() {
    return (
        <section className="page-container flex flex-col items-center gap-4 pt-10 pb-16 text-center md:pt-16 md:pb-24">
            <h1 className="font-display text-[28px] leading-[1.1] font-bold text-ink md:text-4xl">Let ! Ce joueur est introuvable</h1>
            <p className="max-w-md text-sm text-muted md:text-base">
                Aucun joueur ne correspond à cette adresse. Retrouvez-le depuis le classement ATP ou WTA.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
                <Link
                    href="/classement?circuit=atp"
                    className="flex min-h-11 items-center rounded-full bg-brand-deep px-5 font-display font-semibold text-white hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Classement ATP
                </Link>
                <Link
                    href="/classement?circuit=wta"
                    className="flex min-h-11 items-center rounded-full bg-white px-5 font-display font-semibold text-brand-deep hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Classement WTA
                </Link>
            </div>
        </section>
    );
}
