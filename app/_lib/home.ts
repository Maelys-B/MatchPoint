import type { Tour } from "@/lib/espn";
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
    const leader = first.athlete.lastName;
    const subtitle = second ? `${formatPoints(first.points - second.points)} points séparent le n°1 du n°2.` : undefined;

    if (!slam) {
        return { eyebrow: undefined, title: `${leader} en tête du classement`, subtitle };
    }
    if (today < slam.start) {
        const days = daysBetween(today, slam.start);
        return {
            eyebrow: `J–${days} · ${slam.name}`,
            title: `J–${days} avant ${slam.withArticle} : ${leader} en tête`,
            subtitle,
        };
    }
    const day = daysBetween(slam.start, today) + 1;
    return {
        eyebrow: `En cours · ${slam.name}`,
        title: `${slam.name}, jour ${day} : ${leader} en tête`,
        subtitle,
    };
}

export type LiveMatch = {
    tour: Tour;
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
                .map((match) => ({ tour, eventName: event.name, match })),
        ),
    );
    return live.toSorted((a, b) => rankSum(a.match) - rankSum(b.match))[0];
}
