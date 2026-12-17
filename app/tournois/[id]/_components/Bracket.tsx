import type { Tour } from "@/lib/espn";
import type { DrawRound } from "../_lib/draw";
import { matchHref } from "../_lib/href";
import MatchCard from "./MatchCard";

const COLUMNS = 3;

export default function Bracket({ rounds, selected, id, tour }: { rounds: DrawRound[]; selected: number; id: string; tour: Tour }) {
    const round = rounds[selected];

    if (!round.bracket) {
        return (
            <ol className="grid gap-3 lg:grid-cols-2 lg:gap-6">
                {round.slots.map((match) => match && (
                    <li key={match.id}>
                        <MatchCard match={match} href={matchHref(id, tour, match.id)} />
                    </li>
                ))}
            </ol>
        );
    }

    const start = Math.max(0, Math.min(selected, rounds.length - COLUMNS));
    const columns = rounds
        .map((candidate, index) => ({ round: candidate, index }))
        .slice(start, start + COLUMNS)
        .filter((column) => column.round.bracket);

    return (
        <div className="grid gap-x-16 lg:grid-cols-3">
            {columns.map((column, position) => {
                const first = position === 0;
                const last = position === columns.length - 1;

                return (
                    <section
                        key={column.round.key}
                        aria-labelledby={`round-${column.round.key}`}
                        className={`flex-col ${column.index === selected ? "flex" : "hidden lg:flex"}`}
                    >
                        <h3 id={`round-${column.round.key}`} className="sr-only text-[11px] text-muted uppercase lg:not-sr-only lg:pb-3">
                            {column.round.long}
                        </h3>
                        <ol className="flex flex-1 flex-col gap-3 lg:grid lg:auto-rows-fr lg:gap-0">
                            {column.round.slots.map((match, index) => (
                                <li
                                    key={match?.id ?? `vide-${index}`}
                                    className={`relative lg:flex lg:items-center lg:py-3 ${match ? "" : "hidden"}`}
                                >
                                    {match && !first && (
                                        <span aria-hidden="true" className="absolute top-1/2 right-full hidden w-8 border-t border-ink/20 lg:block" />
                                    )}
                                    {match && !last && (
                                        <span
                                            aria-hidden="true"
                                            className={`absolute left-full hidden w-8 border-r border-ink/20 lg:block ${
                                                index % 2 === 0 ? "top-1/2 bottom-0 border-t" : "top-0 bottom-1/2 border-b"
                                            }`}
                                        />
                                    )}
                                    {match && <MatchCard match={match} href={matchHref(id, tour, match.id)} />}
                                </li>
                            ))}
                        </ol>
                    </section>
                );
            })}
        </div>
    );
}
