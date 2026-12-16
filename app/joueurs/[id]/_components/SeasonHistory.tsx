import Link from "next/link";
import { getEvent, getEventLog, getScoreboardRange, type Tour } from "@/lib/espn";
import {
    eventIds,
    formatDates,
    hasWon,
    matchScore,
    shortName,
    singlesTournaments,
    toEspnDate,
    tournamentResult,
} from "../_lib/history";
import { roundLabel } from "../_lib/rounds";

const arrowClass = "flex size-10 items-center justify-center rounded-full text-lg";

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
                <h2 id="history-title" className="font-display text-xl font-bold text-ink md:text-2xl">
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

    return (
        <section aria-labelledby="history-title" className="flex flex-col gap-4 md:gap-6">
            <div className="flex items-center justify-between gap-4">
                <h2 id="history-title" className="font-display text-xl font-bold text-ink md:text-2xl">
                    Historique de la saison
                </h2>
                <nav aria-label="Tournois de la saison" className="flex items-center gap-2">
                    {index > 1 ? (
                        <Link href={href(index - 1)} scroll={false} className={`${arrowClass} bg-white text-ink hover:bg-brand-soft`}>
                            <span aria-hidden="true">←</span>
                            <span className="sr-only">Tournoi précédent</span>
                        </Link>
                    ) : (
                        <span aria-hidden="true" className={`${arrowClass} text-ink/20`}>←</span>
                    )}
                    <p className="text-[11px] whitespace-nowrap text-muted uppercase">
                        Tournoi {index} sur {count}
                    </p>
                    {index < count ? (
                        <Link href={href(index + 1)} scroll={false} className={`${arrowClass} bg-white text-ink hover:bg-brand-soft`}>
                            <span aria-hidden="true">→</span>
                            <span className="sr-only">Tournoi suivant</span>
                        </Link>
                    ) : (
                        <span aria-hidden="true" className={`${arrowClass} text-ink/20`}>→</span>
                    )}
                </nav>
            </div>

            <article className="flex flex-col gap-5 rounded-2xl bg-white p-5 md:flex-row md:gap-10 md:p-6">
                <div className="flex flex-col gap-2 md:w-64 md:shrink-0">
                    <h3 className="font-display text-xl font-bold text-ink md:text-2xl">{event.name}</h3>
                    <p className="text-[13px] text-muted">
                        {formatDates(event.date, event.endDate)}
                        {city && ` · ${city}`}
                    </p>
                    <p className="self-start rounded-full bg-brand-deep px-3 py-1 text-xs font-bold text-white">
                        {tournamentResult(current, id, tour)}
                    </p>
                </div>

                <ol className="flex flex-1 flex-col">
                    {matches.toReversed().map((match) => {
                        const won = hasWon(match, id);
                        const opponent = match.competitors.find((competitor) => competitor.id !== id);
                        const score = matchScore(scoreboard, match.id, id);

                        return (
                            <li key={match.id} className="flex items-center gap-3 border-t border-ink/10 py-3 first:border-t-0 md:gap-6">
                                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                    <span className="truncate font-display text-[13px] font-bold text-ink md:text-base">
                                        {opponent ? shortName(opponent.name) : "Adversaire inconnu"}
                                    </span>
                                    <span className="text-[11px] text-muted">{roundLabel(match.round.description)}</span>
                                </span>
                                <span className="flex shrink-0 gap-2 font-display text-[13px] text-ink tabular-nums md:text-base">
                                    {score
                                        ? score.map((set, index) => (
                                              <span key={index}>
                                                  {set.player}–{set.opponent}
                                                  {set.tiebreak !== undefined && (
                                                      <>
                                                          <sup aria-hidden="true" className="text-[9px] md:text-[11px]">
                                                              {set.tiebreak}
                                                          </sup>
                                                          <span className="sr-only"> (jeu décisif {set.tiebreak})</span>
                                                      </>
                                                  )}
                                              </span>
                                          ))
                                        : "—"}
                                </span>
                                <span
                                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                        won ? "bg-brand-deep text-white" : "bg-ink/10 text-ink"
                                    }`}
                                >
                                    <span aria-hidden="true">{won ? "V" : "D"}</span>
                                    <span className="sr-only">{won ? "Victoire" : "Défaite"}</span>
                                </span>
                            </li>
                        );
                    })}
                </ol>
            </article>
        </section>
    );
}
