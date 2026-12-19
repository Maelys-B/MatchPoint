import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getEvent, getEventLog, getScoreboardRange, headshotUrl, type Tour } from "@/lib/espn";
import {
    eventIds,
    formatDates,
    hasWon,
    isPlayed,
    matchEnding,
    matchScore,
    shortName,
    singlesTournaments,
    toEspnDate,
    tournamentResult,
} from "../_lib/history";
import { roundLabel } from "../_lib/rounds";
import Portrait from "@/components/Portrait";
import { matchHref } from "@/app/tournois/[id]/_lib/href";
import { SURFACE_LABELS, tournamentSurface, type Surface } from "@/lib/data/tournaments";

const arrowClass = "flex size-10 items-center justify-center rounded-lg";

const surfaceDot: Record<Surface, string> = {
    hard: "bg-hard",
    clay: "bg-clay",
    grass: "bg-grass",
};


export default async function SeasonHistory({
    tour,
    id,
    season,
    position,
}: {
    tour: Tour;
    id: string;
    season: number;
    position?: number;
}) {
    const log = await getEventLog(tour, id, season).catch(() => null);
    const ids = log ? eventIds(log) : [];
    const events = await Promise.all(ids.map((eventId) => getEvent(tour, eventId).catch(() => null)));
    const tournaments = singlesTournaments(events, id);

    if (tournaments.length === 0) {
        return (
            <section aria-labelledby="history-title" className="flex flex-col gap-4">
                <h2 id="history-title" className="font-display text-2xl font-bold text-ink md:text-4xl">
                    Historique de la saison
                </h2>
                <p className="rounded-2xl bg-white p-5 text-[13px] text-muted">Aucun tournoi en simple joué cette saison.</p>
            </section>
        );
    }

    const count = tournaments.length;
    const index = Math.min(position ?? count, count);
    const current = tournaments[index - 1];
    const { event, matches } = current;
    const scoreboard = await getScoreboardRange(tour, toEspnDate(event.date), toEspnDate(event.endDate)).catch(() => null);
    const city = event.location?.city && event.location.city !== "Various" ? event.location.city : undefined;
    const href = (target: number) => `/joueurs/${id}?circuit=${tour}&tournoi=${target}`;

    const surface = tournamentSurface(event.name, tour);

    return (
        <section aria-labelledby="history-title" className="flex flex-col gap-4 md:gap-6">
            <h2 id="history-title" className="font-display text-2xl font-bold text-ink md:text-4xl">
                Historique de la saison
            </h2>

            <article className="flex flex-col gap-5 rounded-2xl bg-white p-5 md:gap-6 md:p-6">
                <nav aria-label="Tournois de la saison" className="flex items-center justify-between gap-2">
                    {index > 1 ? (
                        <Link href={href(index - 1)} scroll={false} className={`${arrowClass} bg-brand-soft text-ink hover:bg-brand hover:text-white`}>
                            <ArrowLeft aria-hidden="true" className="size-5" />
                            <span className="sr-only">Tournoi précédent</span>
                        </Link>
                    ) : (
                        <span aria-hidden="true" className={`${arrowClass} bg-brand-soft/50 text-ink/20`}>
                            <ArrowLeft className="size-5" />
                        </span>
                    )}
                    <p className="text-[11px] whitespace-nowrap text-muted">
                        Tournoi {index} sur {count}
                    </p>
                    {index < count ? (
                        <Link href={href(index + 1)} scroll={false} className={`${arrowClass} bg-brand-soft text-ink hover:bg-brand hover:text-white`}>
                            <ArrowRight aria-hidden="true" className="size-5" />
                            <span className="sr-only">Tournoi suivant</span>
                        </Link>
                    ) : (
                        <span aria-hidden="true" className={`${arrowClass} bg-brand-soft/50 text-ink/20`}>
                            <ArrowRight className="size-5" />
                        </span>
                    )}
                </nav>

                <div className="flex flex-col gap-3">
                    <h3 className="font-display text-2xl font-bold text-brand-deep md:text-[28px]">{event.name}</h3>
                    <p className="text-[11px] text-muted md:text-xs">
                        {formatDates(event.date, event.endDate)}
                        {city && ` · ${city}`}
                    </p>
                    <p className="flex items-center gap-2 text-[11px] text-ink md:text-xs">
                        <span aria-hidden="true" className={`size-2 rounded-full ${surfaceDot[surface]}`} />
                        <span className="sr-only">Surface : </span>
                        {SURFACE_LABELS[surface]}
                    </p>
                </div>

                <div className="flex flex-col gap-1">
                    <p className="font-display text-2xl font-bold text-brand-deep md:text-[28px]">{tournamentResult(current, id, tour)}</p>
                    <p className="text-[11px] text-muted">Saison {season}</p>
                </div>

                <ol className="flex flex-col gap-2">
                    {matches.toReversed().map((match) => {
                        const won = hasWon(match, id);
                        const played = isPlayed(match);
                        const opponent = match.competitors.find((competitor) => competitor.id !== id);
                        const score = matchScore(scoreboard, match.id, id);
                        const ending = matchEnding(match);
                        const content = (
                            <>
                                <span className="size-8 shrink-0 overflow-hidden rounded-full bg-white">
                                    <Portrait src={opponent ? headshotUrl(opponent.id) : undefined} size={32} />
                                </span>
                                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                    <span className="truncate font-display text-[13px] font-bold text-brand-deep md:text-base">
                                        {opponent ? shortName(opponent.name) : "Adversaire inconnu"}
                                    </span>
                                    <span className="text-[11px] text-muted">{roundLabel(match.round.description)}</span>
                                </span>
                                <span className="flex shrink-0 gap-1.5 font-display text-[13px] font-bold text-brand-deep tabular-nums min-[360px]:gap-2 md:text-base">
                                    {score
                                        ? score.map((set, index) => (
                                              <span key={index}>
                                                  {set.player}–{set.opponent}
                                                  {set.tiebreak !== undefined && (
                                                      <>
                                                          <sup aria-hidden="true" className="text-[9px] font-normal md:text-[11px]">
                                                              {set.tiebreak}
                                                          </sup>
                                                          <span className="sr-only"> (jeu décisif {set.tiebreak})</span>
                                                      </>
                                                  )}
                                              </span>
                                          ))
                                        : played
                                          ? ending !== "walkover" && "—"
                                          : <span className="self-center font-sans text-[11px] font-normal text-muted">À venir</span>}
                                    {ending && (
                                        <span className="self-center font-sans text-[11px] font-normal text-muted">
                                            {ending === "walkover" ? "Forfait" : "Abandon"}
                                        </span>
                                    )}
                                </span>
                                <span className={`w-3 shrink-0 text-center text-[11px] font-bold ${won ? "text-grass" : "text-live"}`}>
                                    {played && (
                                        <>
                                            <span aria-hidden="true">{won ? "V" : "D"}</span>
                                            <span className="sr-only">{won ? "Victoire" : "Défaite"}</span>
                                        </>
                                    )}
                                </span>
                            </>
                        );

                        return (
                            <li key={match.id}>
                                {opponent ? (
                                    <Link
                                        href={matchHref(event.id, tour, match.id)}
                                        className="group flex min-h-14 items-center gap-2 rounded-xl bg-brand-soft px-3 py-2.5 hover:bg-brand/15 min-[360px]:gap-3 md:gap-5 md:px-4"
                                    >
                                        {content}
                                        <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-ink transition-transform group-hover:translate-x-0.5" />
                                    </Link>
                                ) : (
                                    <div className="flex min-h-14 items-center gap-2 rounded-xl bg-brand-soft px-3 py-2.5 min-[360px]:gap-3 md:gap-5 md:px-4">{content}</div>
                                )}
                            </li>
                        );
                    })}
                </ol>
            </article>
        </section>
    );
}
