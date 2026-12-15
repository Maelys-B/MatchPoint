import Link from "next/link";
import type { Tour } from "@/lib/espn";
import type { EspnRank } from "@/lib/types/espn";

export default function RaceToTheTop({ players, tourName, tour }: { players: EspnRank[]; tourName: string; tour: Tour }) {
    const leaderPoints = players[0].points;

    return (
        <section aria-labelledby="race-title" className="flex flex-col gap-6">
            <h2 id="race-title" className="font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[44px]">
                La course au trône
            </h2>
            <p className="text-[11px] text-muted">{tourName} · TOP 5 · Points et écart au n°1</p>
            <ol className="flex flex-col gap-6">
                {players.map((rank) => {
                    const gap = leaderPoints - rank.points;

                    return (
                        <li key={rank.athlete.id} className="relative flex flex-col gap-2">
                            <div className="flex items-baseline gap-2 md:gap-6">
                                <span className="w-6 shrink-0 text-[11px] text-muted">
                                    {String(rank.current).padStart(2, "0")}
                                </span>
                                <Link
                                    href={`/joueurs/${rank.athlete.id}?circuit=${tour}`}
                                    className="min-w-0 flex-1 truncate font-display text-[15px] font-bold text-ink after:absolute after:inset-0 after:content-[''] hover:underline md:text-xl"
                                >
                                    {rank.athlete.lastName}
                                </Link>
                                <span className="w-15 shrink-0 text-right font-display text-[15px] font-bold text-ink">
                                    {rank.points}
                                </span>
                                <span className="w-15 shrink-0 text-right text-[11px] text-muted md:w-25">
                                    {gap === 0 ? "Écart 0" : `−${gap}`}
                                </span>
                            </div>
                            <div aria-hidden="true" className="h-1.5">
                                <div
                                    className={`h-full rounded-full ${gap === 0 ? "bg-brand-deep" : "bg-brand"}`}
                                    style={{ width: `${(rank.points / leaderPoints) * 100}%` }}
                                />
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
