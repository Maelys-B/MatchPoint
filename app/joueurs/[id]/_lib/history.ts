import type { Tour } from "@/lib/espn";
import type { ParamValue } from "@/lib/params";
import type { EspnEventCompetition, EspnEventLogResponse, EspnEventResponse, EspnScoreboardResponse } from "@/lib/types/espn";
import { roundElimination } from "./rounds";

export type MatchSet = {
    player: number;
    opponent: number;
    tiebreak?: number;
};

export type SeasonTournament = {
    event: EspnEventResponse;
    matches: EspnEventCompetition[];
};

const dateRange = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "America/New_York" });

export function toPosition(value: ParamValue): number | undefined {
    const position = Number(Array.isArray(value) ? value[0] : value);
    return Number.isInteger(position) && position > 0 ? position : undefined;
}

export function eventIds(log: EspnEventLogResponse): string[] {
    const ids = log.events.items
        .map((item) => item.event.$ref.match(/events\/([^/?]+)/)?.[1])
        .filter((eventId): eventId is string => eventId !== undefined);
    return [...new Set(ids)];
}

export function singlesTournaments(events: (EspnEventResponse | null)[], id: string): SeasonTournament[] {
    return events
        .flatMap((event) => {
            if (!event?.competitions) {
                return [];
            }
            const matches = event.competitions
                .filter((match) => match.type.slug.endsWith("-singles"))
                .filter((match) => match.competitors.some((competitor) => competitor.id === id))
                .sort((a, b) => a.date.localeCompare(b.date));
            return matches.length > 0 ? [{ event, matches }] : [];
        })
        .sort((a, b) => a.event.date.localeCompare(b.event.date));
}

export function isPlayed(match: EspnEventCompetition) {
    return match.competitors.some((competitor) => competitor.winner === true);
}

export function hasWon(match: EspnEventCompetition, id: string) {
    return match.competitors.find((competitor) => competitor.id === id)?.winner === true;
}

export function tournamentResult({ event, matches }: SeasonTournament, id: string, tour: Tour) {
    const last = matches[matches.length - 1];
    const won = hasWon(last, id);
    const round = last.round.description;

    if (!isPlayed(last)) {
        return "En lice";
    }
    if (round === "Final") {
        return won ? (tour === "wta" ? "Vainqueure" : "Vainqueur") : "Finaliste";
    }
    if (!won || event.status?.type.state === "post") {
        return `${tour === "wta" ? "Éliminée" : "Éliminé"} ${roundElimination(round)}`;
    }
    return "En lice";
}

export function matchScore(scoreboard: EspnScoreboardResponse | null, matchId: string, id: string) {
    const match = scoreboard?.events
        .flatMap((event) => event.groupings)
        .flatMap((group) => group.competitions)
        .find((competition) => competition.id === matchId);
    const player = match?.competitors.find((competitor) => competitor.id === id);
    const opponent = match?.competitors.find((competitor) => competitor.id !== id);

    if (!player?.linescores || !opponent?.linescores) {
        return undefined;
    }
    return player.linescores.map((set, index): MatchSet => {
        const other = opponent.linescores?.[index];
        const tiebreaks = [set.tiebreak, other?.tiebreak].filter((points) => points !== undefined);
        return {
            player: set.value,
            opponent: other?.value ?? 0,
            tiebreak: tiebreaks.length === 2 ? Math.min(...tiebreaks) : undefined,
        };
    });
}

export function matchEnding(match: EspnEventCompetition) {
    const text = match.notes?.map((note) => note.text).join(" ") ?? "";

    if (/\bw\/o\b/i.test(text)) {
        return "walkover";
    }
    if (/\bret\.?$/i.test(text.trim())) {
        return "retired";
    }
    return undefined;
}

export function shortName(name: string) {
    const [first, ...rest] = name.split(" ");
    return rest.length > 0 ? `${first[0]}. ${rest.join(" ")}` : name;
}

export function toEspnDate(date: string) {
    return date.slice(0, 10).replaceAll("-", "");
}

export function formatDates(start: string, end: string) {
    return dateRange.formatRange(new Date(start), new Date(end));
}
