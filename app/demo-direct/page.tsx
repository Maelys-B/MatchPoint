import { Suspense } from "react";
import { connection } from "next/server";
import type { DrawMatch } from "@/lib/espn";
import { getTournament } from "@/app/tournois/[id]/_lib/tournament";
import Bracket from "@/app/tournois/[id]/_components/Bracket";
import UpcomingList from "@/app/tournois/_components/UpcomingList";

function simulate(match: DrawMatch): DrawMatch {
    const [first, second] = match.players;
    if (match.id === "187604") {
        return {
            ...match,
            state: "in",
            completed: false,
            players: [first && { ...first, sets: [6, 4], serving: true, points: "30" }, second && { ...second, sets: [4, 3], points: "15" }],
        };
    }
    if (match.id === "187605") {
        return {
            ...match,
            state: "post",
            completed: true,
            players: [first && { ...first, winner: true, sets: [7, 7] }, second && { ...second, winner: false, sets: [5, 5] }],
        };
    }
    return match;
}

async function Demo() {
    await connection();
    const tournament = await getTournament("504-2026", "wta");
    if (!tournament) {
        return <p>Tournoi introuvable</p>;
    }
    const rounds = tournament.rounds.map((round) => ({ ...round, slots: round.slots.map((slot) => slot && simulate(slot)) }));
    const selected = rounds.findIndex((round) => round.key === "quarts");

    return (
        <>
            <UpcomingList id="demo-ongoing" title="En cours" entries={[tournament.entry]} live={[tournament.entry.id]} />
            <Bracket rounds={rounds} selected={selected} id="504-2026" tour="wta" />
        </>
    );
}

export default function DemoPage() {
    return (
        <section className="page-container flex flex-col gap-12 pt-6 pb-16">
            <Suspense fallback={null}>
                <Demo />
            </Suspense>
        </section>
    );
}
