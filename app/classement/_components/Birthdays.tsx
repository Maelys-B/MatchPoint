import { connection } from "next/server";
import { getAthlete, type Tour } from "@/lib/espn";
import type { EspnRank } from "@/lib/types/espn";
import { todayInParis } from "../_lib/params";
import PlayerHighlight from "./PlayerHighlight";

export default async function Birthdays({ players, tour }: { players: EspnRank[]; tour: Tour }) {
    await connection();
    const today = todayInParis();

    const athletes = await Promise.all(
        players.map((rank) => getAthlete(tour, rank.athlete.id).catch(() => null))
    );

    const birthdays = players
        .map((rank, index) => ({ rank, dateOfBirth: athletes[index]?.dateOfBirth }))
        .filter(({ dateOfBirth }) => dateOfBirth?.slice(5, 10) === today.slice(5, 10))
        .slice(0, 3)
        .map(({ rank, dateOfBirth }) => ({
            rank,
            age: Number(today.slice(0, 4)) - Number(dateOfBirth?.slice(0, 4)),
        }));

    return (
        <section aria-labelledby="birthdays-title" className="flex flex-col gap-4 rounded-2xl bg-white p-5">
            <h2 id="birthdays-title" className="text-[11px] text-muted uppercase">
                Anniversaires du jour
            </h2>
            {birthdays.length === 0 ? (
                <p className="text-[13px] text-muted">Aucun anniversaire aujourd&apos;hui</p>
            ) : (
                <ul className="flex flex-col gap-4">
                    {birthdays.map(({ rank, age }) => (
                        <PlayerHighlight key={rank.athlete.id} rank={rank} tour={tour}>
                            fête ses {age} ans aujourd&apos;hui
                        </PlayerHighlight>
                    ))}
                </ul>
            )}
        </section>
    );
}

export function BirthdaysLoading() {
    return (
        <section aria-busy="true" className="flex flex-col gap-4 rounded-2xl bg-white p-5">
            <h2 className="text-[11px] text-muted uppercase">Anniversaires du jour</h2>
            <p className="text-[13px] text-muted">Service en cours…</p>
        </section>
    );
}
