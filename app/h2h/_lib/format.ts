const ROUNDS: Record<string, string> = {
    Final: "Finale",
    Semifinal: "Demi-finale",
    Semifinals: "Demi-finale",
    Quarterfinal: "Quart",
    Quarterfinals: "Quart",
    "Round of 16": "8e de finale",
    "Round Robin": "Poules",
    "Group Stage": "Poules",
    "Round of 32": "16e de finale",
    "Round of 64": "32e de finale",
    "Round of 128": "64e de finale",
};

export function roundLabel(round: string) {
    if (ROUNDS[round]) {
        return ROUNDS[round];
    }
    const number = round.match(/^Round (\d+)$/)?.[1];
    if (number) {
        return number === "1" ? "1er tour" : `${number}e tour`;
    }
    return round;
}

export function formatScore(score: string) {
    return score.replaceAll("-", "–");
}

export function formatDate(date: string) {
    const [year, month, day] = date.split("-");
    return `${day}/${month}/${year}`;
}

export function formatNumber(value: number) {
    return value.toLocaleString("fr-FR");
}

export function percent(part: number, total: number) {
    return total > 0 ? Math.round((part / total) * 100) : 0;
}
