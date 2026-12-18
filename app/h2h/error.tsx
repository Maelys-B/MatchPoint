"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function H2hError({ error, retry }: { error: unknown; retry: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <section role="alert" data-surface="dark" className="page-container flex flex-col items-center gap-4 pt-10 pb-16 text-center md:pt-16 md:pb-24">
            <h1 className="font-display text-[28px] leading-[1.1] font-bold text-white md:text-4xl">Faute !</h1>
            <p className="text-sm text-white/80 md:text-base">Le face-à-face n&apos;a pas pu être chargé.</p>
            <div className="flex flex-wrap justify-center gap-3">
                <button
                    type="button"
                    onClick={() => retry()}
                    className="min-h-11 rounded-full bg-ball px-5 font-display font-semibold text-brand-deep transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Rejouer le point
                </button>
                <Link
                    href="/h2h"
                    className="flex min-h-11 items-center rounded-full bg-white px-5 font-display font-semibold text-brand-deep hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Revenir au duel par défaut
                </Link>
            </div>
        </section>
    );
}
