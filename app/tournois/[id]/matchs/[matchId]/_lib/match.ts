import type { DrawMatch, DrawPlayer } from "@/lib/espn";
import { isFinished, type DrawRound } from "../../../_lib/draw";

export type MatchStatus = "live" | "finished" | "upcoming";

export type SetScore = {
    first: number;
    second: number;
    current: boolean;
};

export type PathStep = {
    round: DrawRound;
    match: DrawMatch;
    opponent: DrawPlayer | null;
    won: boolean;
    current: boolean;
};

export function findMatch(rounds: DrawRound[], matchId: string) {
    for (const round of rounds) {
        const match = round.slots.find((slot) => slot?.id === matchId);
        if (match) {
            return { match, round };
        }
    }
    return null;
}

export function matchStatus(match: DrawMatch): MatchStatus {
    if (match.state === "in") {
        return "live";
    }
    return isFinished(match) ? "finished" : "upcoming";
}

export function setScores(match: DrawMatch): SetScore[] {
    const [first, second] = match.players;
    const count = Math.max(first?.sets.length ?? 0, second?.sets.length ?? 0);
    return Array.from({ length: count }, (_, index) => ({
        first: first?.sets[index] ?? 0,
        second: second?.sets[index] ?? 0,
        current: match.state === "in" && index === count - 1,
    }));
}

export function setsWon(match: DrawMatch) {
    return setScores(match)
        .filter((set) => !set.current && set.first !== set.second)
        .reduce(([first, second], set) => (set.first > set.second ? [first + 1, second] : [first, second + 1]), [0, 0]);
}

export function scoreFor(match: DrawMatch, playerId: string) {
    const mine = match.players.findIndex((player) => player?.id === playerId);
    return setScores(match)
        .map((set) => (mine === 0 ? `${set.first}–${set.second}` : `${set.second}–${set.first}`))
        .join(" ");
}

export function playerPath(rounds: DrawRound[], playerId: string, current: DrawMatch): PathStep[] {
    const steps = rounds.flatMap((round) =>
        round.slots
            .filter((match): match is DrawMatch => match !== null && match.players.some((player) => player?.id === playerId))
            .map((match) => ({
                round,
                match,
                opponent: match.players.find((player) => player?.id !== playerId) ?? null,
                won: match.players.some((player) => player?.id === playerId && player.winner),
                current: match.id === current.id,
            })),
    );
    const end = steps.findIndex((step) => step.current);
    return end === -1 ? steps : steps.slice(0, end + 1);
}

const dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

export function matchDate(match: DrawMatch) {
    return match.date ? dateFormat.format(new Date(match.date)) : undefined;
}

const SINGLE_ROUNDS: Record<string, string> = {
    "Demi-finales": "Demi-finale",
    "Quarts de finale": "Quart de finale",
    "Huitièmes de finale": "Huitième de finale",
};

export function roundName(round: DrawRound) {
    return SINGLE_ROUNDS[round.long] ?? round.long;
}
