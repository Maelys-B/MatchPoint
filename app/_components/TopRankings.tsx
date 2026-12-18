import Link from "next/link";
import { getRankings } from "@/lib/espn";
import { TOURS, formatPoints } from "../_lib/home";

export default async function TopRankings() {
    const rankings = await Promise.all(
        TOURS.map(async (tour) => ({ tour, ranks: (await getRankings(tour).catch(() => null))?.rankings[0].ranks.slice(0, 3) ?? [] })),
    );

    return (
        <section aria-labelledby="top-title" className="flex flex-col gap-6">
            <div className="flex items-baseline justify-between gap-4">
                <h2 id="top-title" className="font-display text-2xl font-bold text-ink md:text-[32px]">
                    Au sommet
                </h2>
                <p className="text-[11px] text-muted uppercase">Top 3 mondial</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 md:gap-6">
                {rankings.map(({ tour, ranks }) => (
                    <article key={tour} aria-labelledby={`top-${tour}`} className="flex flex-col gap-2 rounded-3xl bg-white p-5 md:p-6">
                        <div className="flex items-baseline justify-between gap-4 border-b border-ink/10 pb-3">
                            <h3 id={`top-${tour}`} className="font-display text-lg font-bold text-brand-deep">
                                {tour.toUpperCase()}
                            </h3>
                            <Link
                                href={`/classement?circuit=${tour}`}
                                className="flex min-h-11 items-center text-xs text-muted hover:text-brand-deep hover:underline"
                            >
                                Tout voir<span className="sr-only"> du classement {tour.toUpperCase()}</span>
                                <span aria-hidden="true">&nbsp;↗</span>
                            </Link>
                        </div>
                        {ranks.length > 0 ? (
                            <ol className="flex flex-col">
                                {ranks.map((rank) => (
                                    <li key={rank.athlete.id} className="relative flex items-center gap-4 border-t border-ink/10 py-3 first:border-t-0">
                                        <span className="w-6 text-xs text-muted">{String(rank.current).padStart(2, "0")}</span>
                                        <Link
                                            href={`/joueurs/${rank.athlete.id}?circuit=${tour}`}
                                            className="min-w-0 flex-1 truncate text-sm text-ink after:absolute after:inset-0 after:content-[''] hover:underline md:text-base"
                                        >
                                            {rank.athlete.displayName}
                                        </Link>
                                        <span className="font-display text-sm font-bold text-ink tabular-nums md:text-base">
                                            {formatPoints(rank.points)}
                                            <span className="sr-only"> points</span>
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        ) : (
                            <p className="py-3 text-sm text-muted">Classement indisponible.</p>
                        )}
                    </article>
                ))}
            </div>
        </section>
    );
}
