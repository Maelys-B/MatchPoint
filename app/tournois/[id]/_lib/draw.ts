import type { DrawMatch, DrawPlayer, DrawPosition } from "@/lib/espn";
import type { ParamValue } from "@/lib/params";

export type Slot = DrawMatch | null;

export type DrawRound = {
    key: string;
    short: string;
    long: string;
    upcoming: string;
    bracket: boolean;
    linked?: boolean;
    qualifying?: boolean;
    slots: Slot[];
};

const GROUP_ROUNDS = ["Group Stage", "Round Robin"];

const NAMED_ROUNDS: Record<number, Omit<DrawRound, "slots" | "bracket" | "linked" | "qualifying">> = {
    1: { key: "finale", short: "Finale", long: "Finale", upcoming: "La finale approche." },
    2: { key: "demies", short: "Demies", long: "Demi-finales", upcoming: "Les demies approchent." },
    4: { key: "quarts", short: "Quarts", long: "Quarts de finale", upcoming: "Les quarts approchent." },
    8: { key: "8es", short: "8es", long: "Huitièmes de finale", upcoming: "Les 8es approchent." },
};

type Pending = DrawMatch | null | "open";

export function byDate(a: DrawMatch, b: DrawMatch) {
    if (!a.date || !b.date) {
        return a.roundId - b.roundId || Number(a.id) - Number(b.id);
    }
    return (
        a.date.slice(0, 10).localeCompare(b.date.slice(0, 10)) ||
        a.roundId - b.roundId ||
        a.date.localeCompare(b.date) ||
        Number(a.id) - Number(b.id)
    );
}

const ROUND_SIZES: Record<string, number> = {
    Final: 1,
    Semifinal: 2,
    Quarterfinal: 4,
};

function roundLabels(size: number, position: number) {
    if (NAMED_ROUNDS[size]) {
        return NAMED_ROUNDS[size];
    }
    const label = position === 1 ? "1er tour" : `${position}e tour`;
    return { key: label.replace(" ", "-"), short: label, long: label, upcoming: `Le ${label} approche.` };
}

function playerIds(match: DrawMatch) {
    return match.players.flatMap((player) => (player ? [player.id] : []));
}

function withoutDuplicates(matches: DrawMatch[]) {
    const kept = new Map<string, DrawMatch>();
    const rank = (match: DrawMatch) => Number(isFinished(match)) * 2 + Number(Boolean(match.round));
    for (const match of matches.toSorted((a, b) => rank(b) - rank(a))) {
        const ids = playerIds(match);
        const pair = ids.length === 2 ? ids.toSorted().join("-") : match.id;
        if (!kept.has(pair)) {
            kept.set(pair, match);
        }
    }
    return [...kept.values()];
}

function isGroupStage(matches: DrawMatch[]) {
    const hasNumberedRounds = matches.some((match) => match.round.startsWith("Round"));
    return (match: DrawMatch) => GROUP_ROUNDS.includes(match.round) || (!match.round && !hasNumberedRounds);
}

function lostBy(match: DrawMatch, playerId: string) {
    return match.players.some((player) => player && player.id !== playerId && player.winner);
}

function isEarlier(match: DrawMatch, parent: DrawMatch) {
    if (match.round && parent.round && match.roundId !== parent.roundId) {
        return match.roundId < parent.roundId;
    }
    return byDate(match, parent) < 0;
}

function previousMatch(pool: DrawMatch[], used: Set<string>, parent: DrawMatch, playerId: string) {
    const candidates = pool
        .filter((candidate) => !used.has(candidate.id) && isEarlier(candidate, parent) && playerIds(candidate).includes(playerId))
        .toSorted((a, b) => a.roundId - b.roundId || byDate(a, b));
    const kept = candidates.findLast((candidate) => !lostBy(candidate, playerId));
    const furtherLost = candidates.findLast(
        (candidate) => candidate.round && lostBy(candidate, playerId) && candidate.roundId > (kept?.roundId ?? 0),
    );
    const match = furtherLost ?? kept;
    if (match) {
        used.add(match.id);
    }
    return match ?? null;
}

function surname(name: string) {
    return name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().split(" ").at(-1);
}

function namesakeMatch(pool: DrawMatch[], used: Set<string>, parent: DrawMatch, player: DrawPlayer) {
    const name = surname(player.fullName);
    const isNamesake = (match: DrawMatch, other: DrawPlayer | null) =>
        other !== null &&
        other.id !== player.id &&
        surname(other.fullName) === name &&
        !lostBy(match, other.id) &&
        !pool.some((later) => later !== match && byDate(match, later) < 0 && playerIds(later).includes(other.id));
    const matches = pool.filter(
        (match) => !used.has(match.id) && isEarlier(match, parent) && match.players.some((other) => isNamesake(match, other)),
    );
    if (matches.length !== 1) {
        return null;
    }
    used.add(matches[0].id);
    return matches[0];
}

const MAX_DISTANCE = 21 * 24 * 60 * 60 * 1000;
const PLACEHOLDER_YEAR = "2040";

function hasPlaceholderDate(match: DrawMatch) {
    return match.date.slice(0, 4) >= PLACEHOLDER_YEAR;
}

function withValidDates(matches: DrawMatch[]) {
    const times = matches
        .filter((match) => !hasPlaceholderDate(match))
        .map((match) => Date.parse(match.date))
        .sort((a, b) => a - b);
    const median = times[Math.floor(times.length / 2)];
    return matches
        .filter((match) => hasPlaceholderDate(match) || Math.abs(Date.parse(match.date) - median) <= MAX_DISTANCE)
        .map((match) => (hasPlaceholderDate(match) ? { ...match, date: "" } : match));
}

const MAX_DEPTH = 8;

function topMatches(labelled: DrawMatch[], pool: DrawMatch[], roundIds: number[]) {
    if (labelled.length === 0) {
        const last = pool.findLast(isFinished);
        return last ? [last] : [];
    }
    const top = labelled.filter((match) => match.roundId === roundIds[0]);
    const finished = top.filter(isFinished);
    return finished.length > 0 ? finished : top;
}

// linked : les matchs de ce tour mènent de façon sûre à ceux du tour suivant.
type Level = { slots: Slot[]; linked: boolean };

function buildBracket(all: DrawMatch[]): Level[] {
    const matches = withValidDates(all);
    const labelled = withoutDuplicates(matches.filter((match) => match.round)).toSorted(byDate);
    const mainDrawStart = labelled.find((match) => match.date)?.date.slice(0, 10) ?? "";
    const pool = withoutDuplicates(matches.filter((match) => match.round || match.date.slice(0, 10) >= mainDrawStart)).toSorted(byDate);
    const roundIds = [...new Set(labelled.map((match) => match.roundId))].sort((a, b) => b - a);
    const players = new Set(labelled.flatMap(playerIds));
    const depth = labelled.length > 0 ? Math.max(roundIds.length, Math.ceil(Math.log2(Math.max(players.size, 2)))) : MAX_DEPTH;

    const first = topMatches(labelled, pool, roundIds);
    if (first.length === 0) {
        return [];
    }
    const used = new Set(first.map((match) => match.id));
    const levels: Level[] = [{ slots: first, linked: false }];
    let pending: Pending[] = first;

    for (let level = 1; level < depth; level++) {
        const next: Pending[] = pending.flatMap((parent): Pending[] => {
            if (parent === null || parent === "open") {
                return [parent, parent];
            }
            return parent.players.map((player) =>
                player
                    ? (previousMatch(pool, used, parent, player.id) ??
                      (level < depth - 1 ? namesakeMatch(pool, used, parent, player) : null))
                    : "open",
            );
        });
        const spare = labelled.filter((match) => !used.has(match.id) && match.roundId === roundIds[level]);
        let linked = true;
        const filled = next.map((slot) => {
            if (slot !== "open") {
                return slot;
            }
            const match = spare.shift();
            if (match) {
                used.add(match.id);
                // ESPN ne dit pas où mène ce match : sa place est devinée, sauf si aucun joueur n'est encore connu.
                linked &&= playerIds(match).length === 0;
            }
            return match ?? "open";
        });
        const found = filled.filter((slot) => slot !== null && slot !== "open").length;
        if (found * 2 < filled.length) {
            break;
        }
        levels.unshift({ slots: filled.map((slot) => (slot === "open" ? null : slot)), linked });
        pending = filled;
    }
    return levels;
}

function isQualifying(match: DrawMatch) {
    return match.round.startsWith("Qualifying");
}

function qualifyingLabels(round: string) {
    const number = round.match(/\d/)?.[0];
    if (!number) {
        return { key: "qualifs-finale", short: "Qualifs · Fin", long: "Qualifications · Dernier tour", upcoming: "Le dernier tour des qualifications approche." };
    }
    const label = number === "1" ? "1er tour" : `${number}e tour`;
    return { key: `qualifs-${number}`, short: `Qualifs · ${number}`, long: `Qualifications · ${label}`, upcoming: `Le ${label} des qualifications approche.` };
}

function buildQualifying(all: DrawMatch[]): DrawRound[] {
    const matches = withoutDuplicates(withValidDates(all)).toSorted(byDate);
    const names = new Map(matches.toSorted((a, b) => a.roundId - b.roundId).map((match) => [match.roundId, match.round]));
    return [...names].map(([roundId, name]) => ({
        ...qualifyingLabels(name),
        bracket: false,
        qualifying: true,
        slots: matches.filter((match) => match.roundId === roundId),
    }));
}

// Construit l'arbre à partir du tirage officiel. Renvoie null au moindre désaccord entre les matchs et les places.
function buildOfficialBracket(all: DrawMatch[], positions: DrawPosition[]): Level[] | null {
    const matches = withoutDuplicates(withValidDates(all).filter((match) => match.round)).toSorted(byDate);
    const roundIds = [...new Set(matches.map((match) => match.roundId))].sort((a, b) => a - b);
    const officialRounds = [...new Set(positions.map((entry) => entry.round))].sort((a, b) => a - b);
    if (roundIds.length === 0 || roundIds.length !== officialRounds.length) {
        return null;
    }

    const levels: Level[] = [];
    let previous = new Map<string, number>();

    for (const [index, roundId] of roundIds.entries()) {
        const places = positions.filter((entry) => entry.round === officialRounds[index]);
        const slots: Slot[] = Array(2 ** (roundIds.length - 1 - index)).fill(null);
        const current = new Map<string, number>();
        const unknown: DrawMatch[] = [];

        for (const match of matches.filter((candidate) => candidate.roundId === roundId)) {
            const ids = playerIds(match);
            const official = places.find((entry) => entry.matchId === match.id || entry.players.some((id) => ids.includes(id)))?.position;
            const expected = ids.flatMap((id) => (previous.has(id) ? [Math.ceil(previous.get(id)! / 2)] : []));
            const position = official ?? expected[0];

            if (position === undefined) {
                if (ids.length > 0) {
                    return null;
                }
                unknown.push(match);
                continue;
            }
            if (position > slots.length || slots[position - 1] || expected.some((other) => other !== position)) {
                return null;
            }
            slots[position - 1] = match;
            ids.forEach((id) => current.set(id, position));
        }

        const free = places.map((entry) => entry.position).filter((position) => position <= slots.length && !slots[position - 1]);
        if (unknown.length > free.length) {
            return null;
        }
        unknown.forEach((match, order) => {
            slots[free[order] - 1] = match;
        });
        levels.push({ slots, linked: true });
        previous = current;
    }
    return levels;
}

const MIN_INFERRED_ROUNDS = 4;

export function buildRounds(all: DrawMatch[], positions: DrawPosition[] = []): DrawRound[] {
    const matches = all.filter((match) => !isQualifying(match));
    const labelled = matches.some((match) => match.round);
    const inferred = labelled ? [] : buildBracket(matches);
    const inGroup = isGroupStage(matches);
    const mainDraw = matches.filter((match) => !inGroup(match));
    const group = inferred.length >= MIN_INFERRED_ROUNDS ? [] : matches.filter(inGroup);
    const bracket = inferred.length >= MIN_INFERRED_ROUNDS ? inferred : (buildOfficialBracket(mainDraw, positions) ?? buildBracket(mainDraw));

    const groupRound =
        bracket.length > 0
            ? { key: "poules", short: "Poules", long: "Phase de poules", upcoming: "Les poules approchent." }
            : { key: "matchs", short: "Matchs", long: "Matchs disponibles", upcoming: "Le prochain match approche." };
    const top = bracket.at(-1)?.slots ?? [];
    const topSize = top.length > 1 ? (ROUND_SIZES[top[0]?.round ?? ""] ?? top.length) : 1;
    const bracketRounds = bracket.map(({ slots, linked }, index) => ({
        ...roundLabels(topSize * 2 ** (bracket.length - 1 - index), index + 1),
        bracket: true,
        linked,
        slots,
    }));
    const groupRounds = group.length > 0 ? [{ ...groupRound, bracket: false, slots: group.toSorted(byDate) }] : [];
    return [...buildQualifying(all.filter(isQualifying)), ...groupRounds, ...bracketRounds];
}

export function hasUnknownLinks(rounds: DrawRound[]) {
    return rounds.slice(0, -1).some((round) => round.bracket && !round.linked);
}

const COLUMNS = 3;

// Tours affichés côte à côte avec le tour sélectionné : seulement ceux dont les liens sont sûrs.
export function visibleRounds(rounds: DrawRound[], selected: number) {
    const start = Math.max(0, Math.min(selected, rounds.length - COLUMNS));
    let from = selected;
    let to = selected;
    while (from > start && rounds[from - 1].linked) {
        from--;
    }
    while (to < start + COLUMNS - 1 && to < rounds.length - 1 && rounds[to].linked) {
        to++;
    }
    return rounds.slice(from, to + 1).map((round, index) => ({ round, index: from + index }));
}

// Joueur exempté de 1er tour : il occupe la place vide, et on le retrouve au tour suivant.
export function byePlayer(rounds: DrawRound[], roundIndex: number, slotIndex: number) {
    const round = rounds[roundIndex];
    if (!round.linked || round.slots[slotIndex] || !round.slots.some((match) => match?.round === "Round 1")) {
        return null;
    }
    const player = rounds[roundIndex + 1]?.slots[Math.floor(slotIndex / 2)]?.players[slotIndex % 2] ?? null;
    const played = round.slots.some((match) => match && player && playerIds(match).includes(player.id));
    return played ? null : player;
}

export function isTbd(match: DrawMatch) {
    return match.players.some((player) => !player);
}

export function isFinished(match: DrawMatch) {
    return match.state === "post" && match.completed;
}

function mainDrawStarted(rounds: DrawRound[]) {
    return rounds.some((round) => !round.qualifying && round.slots.some((match) => match && (match.state === "in" || isFinished(match))));
}

export function currentRound(rounds: DrawRound[]) {
    const started = mainDrawStarted(rounds);
    const index = rounds.findIndex((round) => !(started && round.qualifying) && round.slots.some((match) => match && !isFinished(match)));
    return index === -1 ? rounds.length - 1 : index;
}

export function toRoundIndex(value: ParamValue, rounds: DrawRound[]) {
    const key = Array.isArray(value) ? value[0] : value;
    const index = rounds.findIndex((round) => round.key === key);
    return index === -1 ? currentRound(rounds) : index;
}

export function matchEnding(match: DrawMatch) {
    const note = match.note ?? "";
    if (/\bw\/o\b/i.test(note)) {
        return "Forfait";
    }
    if (/\bret\.?$/i.test(note.trim())) {
        return "Abandon";
    }
    return undefined;
}

const dayFormat = new Intl.DateTimeFormat("fr-FR", { weekday: "long", timeZone: "Europe/Paris" });
const timeFormat = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

export function matchSchedule(match: DrawMatch) {
    if (!match.date) {
        return "Date inconnue";
    }
    const date = new Date(match.date);
    const day = dayFormat.format(date);
    const label = match.timeValid ? `${day} · ${timeFormat.format(date).replace(":", " h ")}` : day;
    return label.charAt(0).toUpperCase() + label.slice(1);
}

export function matchScore(match: DrawMatch) {
    const [first, second] = match.players;
    const winner = first?.winner ? first : second;
    const loser = winner === first ? second : first;
    return winner?.sets.map((games, index) => `${games}-${loser?.sets[index] ?? 0}`).join(" ") ?? "";
}

export function nextMatch(rounds: DrawRound[]) {
    const started = mainDrawStarted(rounds);
    return rounds
        .filter((round) => !(started && round.qualifying))
        .flatMap((round) => round.slots.filter((match): match is DrawMatch => match !== null && match.state === "pre").map((match) => ({ match, round })))
        .sort((a, b) => byDate(a.match, b.match))[0];
}
