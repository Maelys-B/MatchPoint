import type { Tour } from "@/lib/espn";
import { byDate, byePlayer, visibleRounds, type DrawRound, type Slot } from "../_lib/draw";
import { matchHref } from "../_lib/href";
import MatchCard from "./MatchCard";

export default function Bracket({ rounds, selected, id, tour }: { rounds: DrawRound[]; selected: number; id: string; tour: Tour }) {
    const round = rounds[selected];
    const columns = visibleRounds(rounds, selected);

    if (columns.length === 1) {
        const matches = round.slots.filter((match): match is NonNullable<Slot> => match !== null).toSorted(byDate);
        return (
            <ol className="grid gap-3 lg:grid-cols-2 lg:gap-6">
                {matches.map((match) => (
                    <li key={match.id}>
                        <MatchCard match={match} href={matchHref(id, tour, match.id)} />
                    </li>
                ))}
            </ol>
        );
    }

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
                            {column.round.slots.map((match, index) => {
                                const bye = byePlayer(rounds, column.index, index);

                                return (
                                    <li
                                        key={match?.id ?? `vide-${index}`}
                                        className={`relative lg:items-center lg:py-3 ${match ? "lg:flex" : bye ? "hidden lg:flex" : "hidden"}`}
                                    >
                                        {match && !first && (
                                            <span aria-hidden="true" className="absolute top-1/2 right-full hidden w-8 border-t border-ink/20 lg:block" />
                                        )}
                                        {(match || bye) && !last && (
                                            <span
                                                aria-hidden="true"
                                                className={`absolute left-full hidden w-8 border-r border-ink/20 lg:block ${
                                                    index % 2 === 0 ? "top-1/2 bottom-0 border-t" : "top-0 bottom-1/2 border-b"
                                                }`}
                                            />
                                        )}
                                        {match && <MatchCard match={match} href={matchHref(id, tour, match.id)} />}
                                        {bye && (
                                            <div className="flex w-full items-center justify-between gap-4 rounded-2xl border border-dashed border-ink/20 px-6 py-4">
                                                <p className="truncate font-display text-sm font-bold text-ink">{bye.name}</p>
                                                <p className="shrink-0 text-[11px] text-muted">{tour === "wta" ? "Exemptée" : "Exempté"} de 1er tour</p>
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    </section>
                );
            })}
        </div>
    );
}
