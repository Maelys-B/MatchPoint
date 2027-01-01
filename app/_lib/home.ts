import type { CalendarTournament, Tour } from "@/lib/espn";
import { daysBetween, type SlamDates } from "@/lib/slams";
import type { EspnCompetition, EspnRank, EspnScoreboardResponse } from "@/lib/types/espn";

export const TOURS: Tour[] = ["atp", "wta"];

const POOL_SIZE = 25;

export function dayOfYear(today: string) {
    return daysBetween(`${today.slice(0, 4)}-01-01`, today);
}

export function tourOfTheDay(today: string): Tour {
    return dayOfYear(today) % 2 === 0 ? "atp" : "wta";
}

export function otherTour(tour: Tour): Tour {
    return tour === "atp" ? "wta" : "atp";
}

export function playerOfTheDay(today: string, ranks: EspnRank[]) {
    const pool = ranks.slice(0, POOL_SIZE);
    return pool[Math.floor(dayOfYear(today) / 2) % pool.length];
}

export function formatPoints(points: number) {
    return Math.round(points).toLocaleString("fr-FR");
}

export function headline(today: string, slam: SlamDates | null, ranks: EspnRank[]) {
    const [first, second] = ranks;
    const leader = first?.athlete.lastName;
    const subtitle = first && second ? `${formatPoints(first.points - second.points)} points séparent le n°1 du n°2.` : undefined;

    const lead = leader ? ` : ${leader} en tête` : "";

    if (!slam) {
        return { eyebrow: undefined, title: leader ? `${leader} en tête du classement` : "Le tennis au jour le jour", subtitle };
    }
    if (today < slam.start) {
        const days = daysBetween(today, slam.start);
        return {
            eyebrow: `J–${days} · ${slam.name}`,
            title: `J–${days} avant ${slam.withArticle}${lead}`,
            subtitle,
        };
    }
    const day = daysBetween(slam.start, today) + 1;
    return {
        eyebrow: `En cours · ${slam.name}`,
        title: `${slam.name}, jour ${day}${lead}`,
        subtitle,
    };
}

export type LiveMatch = {
    tour: Tour;
    eventId: string;
    eventName: string;
    match: EspnCompetition;
};

function rankSum(match: EspnCompetition) {
    return match.competitors.reduce((sum, competitor) => sum + (competitor.curatedRank?.current ?? 999), 0);
}

export function findLiveMatch(scoreboards: { tour: Tour; scoreboard: EspnScoreboardResponse | null }[]): LiveMatch | undefined {
    const live = scoreboards.flatMap(({ tour, scoreboard }) =>
        (scoreboard?.events ?? []).flatMap((event) =>
            event.groupings
                .flatMap((group) => group.competitions)
                .filter((match) => match.status.type.state === "in" && match.type.slug.endsWith("-singles"))
                .map((match) => ({ tour, eventId: event.id, eventName: event.name, match })),
        ),
    );
    return live.toSorted((a, b) => rankSum(a.match) - rankSum(b.match))[0];
}

export type FeaturedTournament = {
    tournament: CalendarTournament;
    state: "in" | "pre";
};

export function findFeaturedTournament(tournaments: CalendarTournament[], now: number): FeaturedTournament | undefined {
    const current = tournaments
        .filter((tournament) => Date.parse(tournament.start) <= now && now < Date.parse(tournament.end))
        .toSorted((a, b) => Number(b.major) - Number(a.major) || Date.parse(a.end) - Date.parse(b.end))[0];
    if (current) {
        return { tournament: current, state: "in" };
    }
    const next = tournaments
        .filter((tournament) => Date.parse(tournament.start) > now)
        .toSorted((a, b) => Date.parse(a.start) - Date.parse(b.start) || Number(b.major) - Number(a.major))[0];
    return next ? { tournament: next, state: "pre" } : undefined;
}
