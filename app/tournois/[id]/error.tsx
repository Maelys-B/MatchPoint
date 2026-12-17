"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function TournamentError({ error, retry }: { error: unknown; retry: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <section role="alert" className="page-container flex flex-col items-center gap-4 pt-10 pb-16 text-center md:pt-16 md:pb-24">
            <h1 className="font-display text-[28px] leading-[1.1] font-bold text-ink md:text-4xl">Faute !</h1>
            <p className="text-sm text-muted md:text-base">Le tableau de ce tournoi n&apos;a pas pu être chargé.</p>
            <div className="flex flex-wrap justify-center gap-3">
                <button
                    type="button"
                    onClick={() => retry()}
                    className="min-h-11 rounded-full bg-brand-deep px-5 font-display font-semibold text-white transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Rejouer le point
                </button>
                <Link
                    href="/tournois"
                    className="flex min-h-11 items-center rounded-full bg-white px-5 font-display font-semibold text-brand-deep hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Retour au calendrier
                </Link>
            </div>
        </section>
    );
}
