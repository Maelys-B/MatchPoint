import { cacheLife } from "next/cache";
import { getAthlete, getEvent, type Tour } from "@/lib/espn";
import { SLAMS } from "@/lib/slams";
import { countryName } from "@/lib/data/countries";
import type { EspnRank } from "@/lib/types/espn";
import { getPlayer, getRanks, getSeason } from "@/app/h2h/_lib/players";

export const MAX_TRIES = 10;
export const SKIP = "passe";
const POOL_SIZE = 50;
const CANDIDATES_SIZE = 150;
const MAX_ATTEMPTS = 15;

const SLAM_ROUNDS = [
    { round: "Round 1", label: "1er tour" },
    { round: "Round 2", label: "2e tour" },
    { round: "Round 3", label: "3e tour" },
    { round: "Round 4", label: "8es de finale" },
    { round: "Quarterfinal", label: "Quarts de finale" },
    { round: "Semifinal", label: "Demi-finales" },
    { round: "Final", label: "Finale" },
];

export type Candidate = {
    id: string;
    name: string;
    tour: Tour;
    country: string;
    rank: number;
    points: number;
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

// Lève une erreur si un tournoi est indisponible, pour ne pas garder en cache un résultat incomplet.
async function bestSlamResult(tour: Tour, id: string, year: number): Promise<string | null> {
    "use cache";
    cacheLife("days");

    const events = await Promise.all(SLAMS.map((slam) => getEvent(tour, `${slam.id}-${year}`)));
    let best = { level: -1, label: "" };

    events.forEach((event) => {
        if (Date.parse(event.endDate) > Date.now()) {
            return;
        }
        for (const match of event.competitions ?? []) {
            const player = match.competitors.find((competitor) => competitor.id === id);
            const round = SLAM_ROUNDS.findIndex((entry) => entry.round === match.round.description);
            if (!player || round === -1 || !match.type.slug.endsWith("-singles")) {
                continue;
            }
            const title = round === SLAM_ROUNDS.length - 1 && player.winner === true;
            const level = title ? SLAM_ROUNDS.length : round;
            if (level > best.level) {
                best = { level, label: title ? "Titre" : SLAM_ROUNDS[round].label };
            }
        }
    });

    return best.level === -1 ? null : best.label;
}

async function slamClue(mystery: Candidate, year: number) {
    for (const season of [year, year - 1]) {
        const result = await bestSlamResult(mystery.tour, mystery.id, season).catch(() => null);
        if (result) {
            return { label: `Meilleur tour en Grand Chelem ${season}`, value: result };
        }
    }
    return null;
}

async function buildClues(mystery: Candidate): Promise<Clue[] | null> {
    const year = new Date().getFullYear();
    const [player, current, previous, athlete, slam] = await Promise.all([
        getPlayer(mystery.tour, mystery.id, []),
        getSeason(mystery.tour, mystery.id, year),
        getSeason(mystery.tour, mystery.id, year - 1),
        getAthlete(mystery.tour, mystery.id).catch(() => null),
        slamClue(mystery, year),
    ]);
    const played = (current.won ?? 0) + (current.lost ?? 0) > 0;
    const season = played ? current : previous;
    const seasonYear = played ? year : year - 1;

    const record =
        season.won !== undefined && season.lost !== undefined
            ? `${season.won} V – ${season.lost} D${season.titles ? ` · ${season.titles} titre${season.titles > 1 ? "s" : ""}` : ""}`
            : undefined;
    const range = mystery.rank <= 10 ? "Top 10" : mystery.rank <= 25 ? "Entre 11 et 25" : `Entre 26 et ${POOL_SIZE}`;

    const clues: [string, string, string | undefined][] = [
        ["Main", "expert", player?.hand ? `Main ${player.hand.toLowerCase()}` : undefined],
        ["Taille", "expert", player?.height ? `${player.height} cm` : undefined],
        ["Débuts pro", "expert", player?.debut ? String(player.debut) : undefined],
        [`Bilan de la saison ${seasonYear}`, "difficile", record],
        slam
            ? [slam.label, "difficile", slam.value]
            : [`Gains de la saison ${seasonYear}`, "difficile", season.prize ? `${season.prize.toLocaleString("fr-FR")} $` : undefined],
        ["Ville de naissance", "difficile", birthCity(athlete?.birthPlace?.summary)],
        mystery.headshot
            ? ["Silhouette", "moyen", "Visible sur le portrait"]
            : ["Points au classement", "moyen", `${mystery.points.toLocaleString("fr-FR")} points`],
        ["Pays", "facile", mystery.country],
        ["Classement", "facile", range],
        ["Initiales", "facile", initials(mystery.name)],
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
