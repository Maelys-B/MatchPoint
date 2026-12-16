type Round = {
    label: string;
    elimination: string;
};

const ROUNDS: Record<string, Round> = {
    "Group Stage": { label: "Phase de groupes", elimination: "en phase de groupes" },
    "Round 1": { label: "1er tour", elimination: "au 1er tour" },
    "Round 2": { label: "2e tour", elimination: "au 2e tour" },
    "Round 3": { label: "3e tour", elimination: "au 3e tour" },
    "Round 4": { label: "4e tour", elimination: "au 4e tour" },
    "Round of 16": { label: "8es de finale", elimination: "en 8es" },
    Quarterfinal: { label: "Quarts de finale", elimination: "en quarts" },
    Quarterfinals: { label: "Quarts de finale", elimination: "en quarts" },
    Semifinal: { label: "Demi-finales", elimination: "en demies" },
    Semifinals: { label: "Demi-finales", elimination: "en demies" },
    Final: { label: "Finale", elimination: "en finale" },
};

export function roundLabel(round: string) {
    return ROUNDS[round]?.label ?? round;
}

export function roundElimination(round: string) {
    return ROUNDS[round]?.elimination ?? `· ${round}`;
}
