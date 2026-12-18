import { getAthlete, getAthleteStats, getRankings, headshotUrl, type Tour } from "@/lib/espn";
import { getSurfaceSplits } from "@/lib/acesapi";
import { countryName } from "@/lib/data/countries";
import type { EspnAthleteStatsResponse, EspnRank } from "@/lib/types/espn";

export type H2hPlayer = {
    id: string;
    name: string;
    lastName: string;
    headshot: string;
    rank?: number;
    points?: number;
    age?: number;
    height?: number;
    hand?: string;
    country?: string;
    debut?: number;
};

const HANDS: Record<string, string> = {
    Right: "Droite",
    Left: "Gauche",
};

export async function getRanks(tour: Tour): Promise<EspnRank[]> {
    const rankings = await getRankings(tour).catch(() => null);
    return rankings?.rankings[0]?.ranks ?? [];
}

export async function getPlayer(tour: Tour, id: string, ranks: EspnRank[]): Promise<H2hPlayer | null> {
    const athlete = await getAthlete(tour, id).catch(() => null);
    if (!athlete) {
        return null;
    }
    const rank = ranks.find((entry) => entry.athlete.id === id);
    const hand = athlete.hand?.displayValue;

    return {
        id,
        name: athlete.displayName ?? athlete.fullName,
        lastName: athlete.lastName ?? athlete.displayName,
        headshot: rank?.athlete.headshot ?? headshotUrl(id),
        rank: rank?.current,
        points: rank?.points,
        age: athlete.age || undefined,
        height: athlete.height ? Math.round(athlete.height * 2.54) : undefined,
        hand: hand ? (HANDS[hand] ?? hand) : undefined,
        country: rank ? countryName(rank.athlete.flagAltText) : undefined,
        debut: athlete.debutYear || undefined,
    };
}

function statValue(stats: EspnAthleteStatsResponse | null, name: string) {
    const general = stats?.splits.categories.find((category) => category.name === "general");
    return general?.stats.find((stat) => stat.name === name)?.value;
}

export async function getSeason(tour: Tour, id: string, year: number) {
    const stats = await getAthleteStats(tour, id, year).catch(() => null);
    return {
        won: statValue(stats, "singlesWon"),
        lost: statValue(stats, "singlesLost"),
        titles: statValue(stats, "singlesTitles"),
        prize: statValue(stats, "prize"),
    };
}

export async function getSurfaceForm(tour: Tour, id: string, year: number) {
    return getSurfaceSplits(tour, id, year).catch(() => null);
}
