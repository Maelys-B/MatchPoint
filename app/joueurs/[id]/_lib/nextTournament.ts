import type { EspnScoreboardResponse } from "@/lib/types/espn";
import { roundLabel } from "./rounds";

export type NextTournament =
    | { status: "live"; tournament: string; round: string }
    | { status: "between"; tournament: string; round: string }
    | { status: "upcoming"; tournament: string; date: string }
    | { status: "unknown" };

export function findNextTournament(scoreboard: EspnScoreboardResponse, id: string): NextTournament {
    for (const event of scoreboard.events) {
        const matches = event.groupings
            .filter((group) => group.grouping.slug.endsWith("-singles"))
            .flatMap((group) => group.competitions)
            .filter((match) => match.competitors.some((competitor) => competitor.id === id));

        const live = matches.find((match) => match.status.type.state === "in");
        if (live) {
            return { status: "live", tournament: event.name, round: roundLabel(live.round.displayName) };
        }

        const next = matches
            .filter((match) => match.status.type.state === "pre")
            .sort((a, b) => a.date.localeCompare(b.date))[0];
        if (!next) {
            continue;
        }

        if (event.status?.type.state === "pre") {
            return { status: "upcoming", tournament: event.name, date: event.date };
        }
        return { status: "between", tournament: event.name, round: roundLabel(next.round.displayName) };
    }

    return { status: "unknown" };
}
