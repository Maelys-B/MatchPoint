import { getAthlete, getRankings, type DrawPlayer, type Tour } from "@/lib/espn";

type ProfileComparisonProps = {
    players: DrawPlayer[];
    tour: Tour;
};

const HANDS: Record<string, string> = {
    Right: "Droite",
    Left: "Gauche",
};

async function profile(tour: Tour, player: DrawPlayer, ranks: { athlete: { id: string }; current: number }[]) {
    const athlete = await getAthlete(tour, player.id).catch(() => null);
    const rank = ranks.find((entry) => entry.athlete.id === player.id)?.current;
    const hand = athlete?.hand?.displayValue;
    return {
        name: athlete?.lastName ?? player.name,
        values: [
            rank ? String(rank) : undefined,
            athlete?.age ? `${athlete.age} ans` : undefined,
            athlete?.height ? `${Math.round(athlete.height * 2.54)} cm` : undefined,
            hand ? (HANDS[hand] ?? hand) : undefined,
        ],
    };
}

export default async function ProfileComparison({ players, tour }: ProfileComparisonProps) {
    const rankings = await getRankings(tour).catch(() => null);
    const ranks = rankings?.rankings[0]?.ranks ?? [];
    const [left, right] = await Promise.all(players.map((player) => profile(tour, player, ranks)));
    const labels = [`Rang ${tour.toUpperCase()}`, "Âge", "Taille", "Main"];

    return (
        <section aria-labelledby="profile-title" className="flex flex-col gap-6 md:gap-8">
            <h2 id="profile-title" className="font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[40px]">
                Profil comparé
            </h2>
            <div className="rounded-2xl bg-white px-2 pb-4 md:px-8">
                <table className="w-full table-fixed text-center">
                    <thead>
                        <tr>
                            <th scope="col" className="px-2 pt-6 pb-3 font-display text-lg font-bold text-brand-deep md:text-2xl">
                                {left.name}
                            </th>
                            <th scope="col" className="px-2 pt-6 pb-3 align-top text-[10px] font-normal text-muted uppercase">
                                Profil
                            </th>
                            <th scope="col" className="px-2 pt-6 pb-3 font-display text-lg font-bold text-brand-deep md:text-2xl">
                                {right.name}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {labels.map((label, index) => (
                            <tr key={label}>
                                <td className="px-2 py-3 font-display text-lg font-bold text-brand-deep md:text-2xl">{left.values[index] ?? "—"}</td>
                                <th scope="row" className="px-2 py-3 text-[13px] font-normal text-muted">
                                    {label}
                                </th>
                                <td className="px-2 py-3 font-display text-lg font-bold text-brand-deep md:text-2xl">{right.values[index] ?? "—"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="text-[11px] text-muted">Rang actuel au classement {tour.toUpperCase()}, profils fournis par ESPN.</p>
        </section>
    );
}
