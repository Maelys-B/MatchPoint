import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import type { Tour } from "@/lib/espn";
import type { AcesHeadToHeadMatch } from "@/lib/types/acesapi";
import { SURFACE_LABELS, type Surface } from "@/lib/data/tournaments";
import type { H2hPlayer } from "../_lib/players";
import { formatDate, formatScore, roundLabel } from "../_lib/format";

type LastDuelsProps = {
    matches: AcesHeadToHeadMatch[];
    first: H2hPlayer;
    second: H2hPlayer;
    tour: Tour;
    all: boolean;
    moreHref: string;
    lessHref: string;
};

const PREVIEW = 5;

const SURFACE_DOTS: Record<Surface, string> = {
    hard: "bg-hard",
    clay: "bg-clay",
    grass: "bg-grass",
};

const ENDINGS: Record<string, string> = {
    retired: "ab.",
    walkover: "forfait",
};

function SurfacePill({ surface }: { surface: string }) {
    const known = surface in SURFACE_LABELS ? (surface as Surface) : undefined;
    return (
        <span className="inline-flex min-h-8 items-center gap-2 rounded-full bg-white px-3 text-[12px] text-brand-deep">
            {known && <span aria-hidden="true" className={`size-2 rounded-full ${SURFACE_DOTS[known]}`} />}
            {known ? SURFACE_LABELS[known] : surface}
        </span>
    );
}

function score(match: AcesHeadToHeadMatch) {
    const ending = ENDINGS[match.outcome];
    return [formatScore(match.score), ending].filter(Boolean).join(" ");
}

export default function LastDuels({ matches, first, second, tour, all, moreHref, lessHref }: LastDuelsProps) {
    const duels = all ? matches : matches.slice(0, PREVIEW);
    const hasMore = matches.length > PREVIEW;
    const winnerName = (match: AcesHeadToHeadMatch) => (match.winner_id === first.id ? first.name : second.name);
    const tournamentHref = (match: AcesHeadToHeadMatch) => `/tournois/${match.tournament_id}?circuit=${tour}`;

    return (
        <section aria-labelledby="duels-title" className="flex flex-col gap-4 md:gap-6">
            <div className="flex flex-col gap-3">
                <p className="text-[11px] text-white/80 uppercase">01 / Toutes les confrontations</p>
                <h2 id="duels-title" className="font-display text-[32px] leading-[1.1] font-bold text-white md:text-[40px]">
                    {matches.length > 1 ? `Leurs ${matches.length} duels.` : "Leur seul duel."}
                </h2>
                <p className="text-[12px] text-white/80">Circuit principal · Score donné du point de vue du vainqueur.</p>
            </div>

            <table className="hidden w-full text-left text-white md:table">
                <thead>
                    <tr className="text-[11px] text-white/80 uppercase">
                        <th scope="col" className="pb-4 font-normal">
                            Date
                        </th>
                        <th scope="col" className="pb-4 font-normal">
                            Tournoi
                        </th>
                        <th scope="col" className="pb-4 font-normal">
                            Tour
                        </th>
                        <th scope="col" className="pb-4 font-normal">
                            Surface
                        </th>
                        <th scope="col" className="pb-4 font-normal">
                            Score
                        </th>
                        <th scope="col" className="pb-4 font-normal">
                            Vainqueur
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {duels.map((match) => (
                        <tr key={match.match_id} className="border-b border-white/30">
                            <td className="py-6 text-[13px] text-white/80">{formatDate(match.match_date)}</td>
                            <td className="py-6 pr-4 font-display font-bold">
                                <Link href={tournamentHref(match)} className="hover:underline">
                                    {match.tournament}
                                </Link>
                            </td>
                            <td className="py-6 text-[13px]">{roundLabel(match.round)}</td>
                            <td className="py-6">
                                <SurfacePill surface={match.surface} />
                            </td>
                            <td className="py-6 font-display text-xl font-bold whitespace-nowrap">{score(match)}</td>
                            <td className="py-6 font-display font-bold text-ball">{winnerName(match)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <ul className="flex flex-col gap-3 md:hidden">
                {duels.map((match, index) => (
                    <li key={match.match_id}>
                        <details open={index === 0} className="group rounded-2xl bg-white/10 p-4">
                            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
                                <span className="flex flex-col gap-1">
                                    <span className="text-[13px] text-white">
                                        {formatDate(match.match_date)} · {match.tournament}
                                    </span>
                                    <span className="font-display text-[15px] font-bold text-ball">Vainqueur : {winnerName(match)}</span>
                                </span>
                                <Plus aria-hidden="true" className="size-5 shrink-0 text-white group-open:hidden" />
                                <Minus aria-hidden="true" className="hidden size-5 shrink-0 text-white group-open:block" />
                            </summary>
                            <div className="flex flex-col items-start gap-3 pt-3 text-white">
                                <p className="text-[13px]">{roundLabel(match.round)}</p>
                                <SurfacePill surface={match.surface} />
                                <p className="font-display text-2xl font-bold">{score(match)}</p>
                                <Link href={tournamentHref(match)} className="text-[12px] text-white/80 underline">
                                    Voir le tableau du tournoi
                                </Link>
                            </div>
                        </details>
                    </li>
                ))}
            </ul>

            {hasMore && (
                <Link
                    href={all ? lessHref : moreHref}
                    scroll={all}
                    className="flex min-h-11 items-center self-center rounded-full border border-white px-6 font-display text-sm font-bold text-white transition-colors hover:bg-white hover:text-brand-deep"
                >
                    {all ? "Voir moins" : `Voir plus (${matches.length - PREVIEW})`}
                </Link>
            )}
        </section>
    );
}
