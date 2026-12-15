import type { EspnScoreboardResponse } from "@/lib/types/espn";

export type NextTournament =
    | { status: "live"; tournament: string; round: string }
    | { status: "between"; tournament: string; round: string }
    | { status: "upcoming"; tournament: string; date: string }
    | { status: "unknown" };

const ROUNDS: Record<string, string> = {
    "Group Stage": "Phase de groupes",
    "Round 1": "1er tour",
    "Round 2": "2e tour",
    "Round 3": "3e tour",
    "Round 4": "4e tour",
    "Round of 16": "8es de finale",
    Quarterfinal: "Quarts de finale",
    Quarterfinals: "Quarts de finale",
    Semifinal: "Demi-finales",
    Semifinals: "Demi-finales",
    Final: "Finale",
};

function roundName(round: string) {
    return ROUNDS[round] ?? round;
}

export function findNextTournament(scoreboard: EspnScoreboardResponse, id: string): NextTournament {
    for (const event of scoreboard.events) {
        const matches = event.groupings
            .filter((group) => group.grouping.slug.endsWith("-singles"))
            .flatMap((group) => group.competitions)
            .filter((match) => match.competitors.some((competitor) => competitor.id === id));

        const live = matches.find((match) => match.status.type.state === "in");
        if (live) {
            return { status: "live", tournament: event.name, round: roundName(live.round.displayName) };
        }

        const next = matches
            .filter((match) => match.status.type.state === "pre")
            .sort((a, b) => a.date.localeCompare(b.date))[0];
        if (!next) {
            continue;
        }

        if (event.status.type.state === "in") {
            return { status: "between", tournament: event.name, round: roundName(next.round.displayName) };
        }
        return { status: "upcoming", tournament: event.name, date: event.date };
    }

    return { status: "unknown" };
}
