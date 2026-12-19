import { getAthlete, type Tour } from "@/lib/espn";
import { countryName } from "@/lib/data/countries";
import type { EspnRank } from "@/lib/types/espn";
import { getPlayer, getRanks, getSeason } from "@/app/h2h/_lib/players";

export const MAX_TRIES = 10;
export const SKIP = "passe";
const POOL_SIZE = 50;
const CANDIDATES_SIZE = 150;
const MAX_ATTEMPTS = 15;

export type Candidate = {
    id: string;
    name: string;
    tour: Tour;
    country: string;
    rank: number;
    points: number;
    age?: number;
    headshot?: string;
};

export type Clue = {
    label: string;
    level: string;
    value: string;
};

export type Guess = {
    id: string;
    name: string;
    correct: boolean;
};

export type Answer = {
    id: string;
    name: string;
    tour: Tour;
    country: string;
};

export type MysteryState = {
    date: string;
    clues: Clue[];
    guesses: Guess[];
    status: "playing" | "won" | "lost";
    photo: boolean;
    portrait: string;
    answer?: Answer;
};

export function todayKey(now = new Date()) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(now);
}

function toCandidate(rank: EspnRank, tour: Tour): Candidate {
    return {
        id: rank.athlete.id,
        name: rank.athlete.displayName,
        tour,
        country: countryName(rank.athlete.flagAltText),
        rank: rank.current,
        points: rank.points,
        age: rank.athlete.age || undefined,
        headshot: rank.athlete.headshot,
    };
}

export async function getCandidates(): Promise<Candidate[]> {
    const [atp, wta] = await Promise.all([getRanks("atp"), getRanks("wta")]);
    return [
        ...atp.slice(0, CANDIDATES_SIZE).map((rank) => toCandidate(rank, "atp")),
        ...wta.slice(0, CANDIDATES_SIZE).map((rank) => toCandidate(rank, "wta")),
    ];
}

function hash(text: string) {
    let value = 0;
    for (const char of text) {
        value = (value * 31 + char.charCodeAt(0)) >>> 0;
    }
    return value;
}


function initials(name: string) {
    return name
        .split(" ")
        .filter(Boolean)
        .map((part) => `${part[0]}.`)
        .join(" ");
}

function birthCity(summary?: string) {
    return summary?.split(",")[0]?.trim() || undefined;
}

async function buildClues(mystery: Candidate): Promise<Clue[] | null> {
    const year = new Date().getFullYear();
    const [player, current, previous, athlete] = await Promise.all([
        getPlayer(mystery.tour, mystery.id, []),
        getSeason(mystery.tour, mystery.id, year),
        getSeason(mystery.tour, mystery.id, year - 1),
        getAthlete(mystery.tour, mystery.id).catch(() => null),
    ]);
    const played = (current.won ?? 0) + (current.lost ?? 0) > 0;
    const season = played ? current : previous;
    const seasonYear = played ? year : year - 1;

    const record =
        season.won !== undefined && season.lost !== undefined
            ? `${season.won} V – ${season.lost} D${season.titles ? ` · ${season.titles} titre${season.titles > 1 ? "s" : ""}` : ""}`
            : undefined;
    const range = mystery.rank <= 10 ? "Top 10" : mystery.rank <= 25 ? "Entre 11 et 25" : `Entre 26 et ${POOL_SIZE}`;
    const age = player?.age ?? mystery.age;

    const clues: [string, string, string | undefined][] = [
        ["Main", "expert", player?.hand ? `Main ${player.hand.toLowerCase()}` : undefined],
        ["Taille", "expert", player?.height ? `${player.height} cm` : undefined],
        ["Débuts pro", "expert", player?.debut ? String(player.debut) : undefined],
        [`Bilan de la saison ${seasonYear}`, "difficile", record],
        ["Ville de naissance", "difficile", birthCity(athlete?.birthPlace?.summary)],
        ["Âge", "moyen", age ? `${age} ans` : undefined],
        ["Circuit", "moyen", mystery.tour.toUpperCase()],
        mystery.headshot
            ? ["Silhouette", "moyen", "Visible sur le portrait"]
            : ["Points au classement", "moyen", `${mystery.points.toLocaleString("fr-FR")} points`],
        ["Pays", "facile", mystery.country],
        ["Rang et initiales", "facile", `${range} · ${initials(mystery.name)}`],
    ];

    if (clues.some(([, , value]) => value === undefined)) {
        return null;
    }
    return clues.map(([label, level, value]) => ({ label, level, value: value ?? "" }));
}

export async function findMystery(candidates: Candidate[], date: string): Promise<{ mystery: Candidate; clues: Clue[] } | null> {
    const pool = candidates.filter((candidate) => candidate.rank <= POOL_SIZE);
    const start = hash(date);
    for (let offset = 0; offset < Math.min(pool.length, MAX_ATTEMPTS); offset++) {
        const mystery = pool[(start + offset) % pool.length];
        const clues = await buildClues(mystery);
        if (clues) {
            return { mystery, clues };
        }
    }
    return null;
}

export async function playMystery(guessIds: string[]): Promise<MysteryState | null> {
    const date = todayKey();
    const candidates = await getCandidates();
    const found = await findMystery(candidates, date);
    if (!found) {
        return null;
    }
    const { mystery, clues: allClues } = found;

    const byId = new Map(candidates.map((candidate) => [candidate.id, candidate]));
    const guesses: Guess[] = [];
    for (const id of guessIds.slice(0, MAX_TRIES)) {
        if (id === SKIP) {
            guesses.push({ id, name: "Essai passé", correct: false });
            continue;
        }
        const candidate = byId.get(id);
        if (!candidate || guesses.some((guess) => guess.id === id)) {
            continue;
        }
        const correct = candidate.id === mystery.id;
        guesses.push({ id, name: candidate.name, correct });
        if (correct) {
            break;
        }
    }

    const won = guesses.some((guess) => guess.correct);
    const status = won ? "won" : guesses.length >= MAX_TRIES ? "lost" : "playing";
    const revealed = status === "playing" ? Math.min(guesses.length + 1, MAX_TRIES) : MAX_TRIES;

    return {
        date,
        photo: Boolean(mystery.headshot),
        portrait: `/api/mystere/portrait?v=${hash(`${date}-${mystery.id}`).toString(36)}`,
        clues: allClues.slice(0, revealed),
        guesses,
        status,
        answer:
            status === "playing"
                ? undefined
                : { id: mystery.id, name: mystery.name, tour: mystery.tour, country: mystery.country },
    };
}
