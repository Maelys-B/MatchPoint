import { connection } from "next/server";
import { getAthleteStats, type Tour } from "@/lib/espn";
import type { EspnAthleteStatsResponse } from "@/lib/types/espn";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import SurfaceStats from "./SurfaceStats";
import SeasonHistory from "./SeasonHistory";

async function getLatestSeason(tour: Tour, id: string) {
    await connection();
    const currentYear = new Date().getFullYear();

    for (const year of [currentYear, currentYear - 1]) {
        const stats = await getAthleteStats(tour, id, year).catch(() => null);
        if (stats) {
            return { year, stats };
        }
    }
    return null;
}

function statValue(stats: EspnAthleteStatsResponse | undefined, name: string) {
    const general = stats?.splits.categories.find((category) => category.name === "general");
    return general?.stats.find((stat) => stat.name === name)?.value;
}

export default async function SeasonStats({ tour, id, position }: { tour: Tour; id: string; position?: number }) {
    const season = await getLatestSeason(tour, id);

    const won = statValue(season?.stats, "singlesWon");
    const lost = statValue(season?.stats, "singlesLost");
    const played = (won ?? 0) + (lost ?? 0);
    const prize = statValue(season?.stats, "prize");

    const tiles = [
        { label: "Victoires", value: won, span: "col-span-2" },
        { label: "Défaites", value: lost, span: "col-span-2" },
        { label: "Réussite", value: played > 0 ? `${Math.round(((won ?? 0) / played) * 100)} %` : undefined, span: "col-span-2" },
        { label: "Titres en simple", value: statValue(season?.stats, "singlesTitles"), span: "col-span-3" },
        { label: "Titres en double", value: statValue(season?.stats, "doublesTitles"), span: "col-span-3" },
        { label: "Gains de l'année", value: prize !== undefined ? `${prize.toLocaleString("fr-FR")} $` : undefined, span: "col-span-6" },
    ];

    return (
        <>
            <section aria-labelledby="season-title" className="flex flex-col gap-4 md:gap-6">
                <h2 id="season-title" className="font-display text-2xl font-bold text-ink md:text-4xl">
                    {season ? `La saison ${season.year} en chiffres` : "La saison en chiffres"}
                </h2>

                {season ? (
                    <dl className="grid grid-cols-6 gap-2 md:grid-cols-3 md:gap-6">
                        {tiles.map((tile) => (
                            <div
                                key={tile.label}
                                className={`flex flex-col-reverse justify-end gap-1 rounded-2xl bg-white p-3 md:col-span-1 md:gap-2 md:p-7 ${tile.span}`}
                            >
                                <dt className="text-[11px] text-muted md:text-[13px]">{tile.label}</dt>
                                <dd className="font-display text-[28px] leading-tight font-bold text-brand-deep md:text-3xl lg:text-5xl">{tile.value ?? "—"}</dd>
                            </div>
                        ))}
                    </dl>
                ) : (
                    <p className="rounded-2xl bg-white p-5 text-[13px] text-muted">Données indisponibles pour ce joueur.</p>
                )}

                {season && <SurfaceStats tour={tour} id={id} season={season.year} />}
            </section>

            {season && (
                <Suspense fallback={<Loading />}>
                    <SeasonHistory tour={tour} id={id} season={season.year} position={position} />
                </Suspense>
            )}
        </>
    );
}
