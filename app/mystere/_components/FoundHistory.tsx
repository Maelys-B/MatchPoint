"use client";

import Link from "next/link";
import { useState } from "react";
import type { Tour } from "@/lib/espn";

const PAGE_SIZE = 5;

export type Found = {
    date: string;
    id: string;
    name: string;
    tour: Tour;
    clues: number;
};

function shortDate(date: string) {
    return new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

export default function FoundHistory({ history }: { history: Found[] }) {
    const [visible, setVisible] = useState(PAGE_SIZE);

    if (history.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby="found-title" className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between gap-4">
                <h2 id="found-title" className="font-display text-2xl font-bold text-ink md:text-[28px]">
                    Mes joueurs trouvés
                </h2>
                <p className="text-[13px] text-muted">
                    {history.length} joueur{history.length > 1 ? "s" : ""}
                </p>
            </div>
            <ol className="flex flex-col overflow-hidden rounded-2xl bg-white">
                {history.slice(0, visible).map((entry) => (
                    <li key={entry.date} className="border-ink/5 not-last:border-b">
                        <Link
                            href={`/joueurs/${entry.id}?circuit=${entry.tour}`}
                            className="group flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 transition-colors hover:bg-brand/10"
                        >
                            <span className="flex items-baseline gap-3">
                                <span className="w-20 shrink-0 text-[11px] text-muted">{shortDate(entry.date)}</span>
                                <span className="font-display text-[17px] font-bold text-ink group-hover:text-brand-deep group-hover:underline">{entry.name}</span>
                            </span>
                            <span className="text-[13px] text-brand-deep">
                                Trouvé avec {entry.clues} indice{entry.clues > 1 ? "s" : ""}
                            </span>
                        </Link>
                    </li>
                ))}
            </ol>
            {visible < history.length && (
                <button
                    type="button"
                    onClick={() => setVisible((count) => count + PAGE_SIZE)}
                    className="flex min-h-11 items-center self-start rounded-full border border-ink px-6 text-[13px] font-bold text-ink transition-colors hover:bg-brand-soft"
                >
                    Voir plus
                </button>
            )}
        </section>
    );
}
