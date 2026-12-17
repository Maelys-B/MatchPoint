import Link from "next/link";
import { headshotUrl } from "@/lib/espn";
import Portrait from "@/components/Portrait";
import { findSlam } from "@/lib/slams";
import { SURFACE_LABELS, tournamentSurface, type Surface } from "@/lib/data/tournaments";
import { longDates, type CalendarEntry, type TournamentResult } from "../_lib/calendar";

const SURFACE_DOTS: Record<Surface, string> = {
    hard: "bg-hard",
    clay: "bg-clay",
    grass: "bg-grass",
};

function SurfaceDot({ surface }: { surface: Surface }) {
    return (
        <p className="flex items-center gap-2 text-[11px] text-ink">
            <span aria-hidden="true" className={`size-2 rounded-full ${SURFACE_DOTS[surface]}`} />
            <span className="sr-only">Surface : </span>
            {SURFACE_LABELS[surface]}
        </p>
    );
}

function Winner({ result }: { result: TournamentResult }) {
    if (!result.winner) {
        return <p className="text-[13px] text-muted">Résultat indisponible</p>;
    }

    return (
        <div className="flex items-center gap-3">
            <span className="size-9 shrink-0 overflow-hidden rounded-full bg-brand-soft">
                <Portrait src={headshotUrl(result.winner.id)} size={36} />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-[10px] text-muted uppercase">
                    {result.tour === "wta" ? "Vainqueure" : "Vainqueur"} {result.tour.toUpperCase()}
                </p>
                <Link
                    href={`/joueurs/${result.winner.id}?circuit=${result.tour}`}
                    className="truncate font-display text-[13px] font-bold text-ink hover:text-brand-deep"
                >
                    {result.winner.name}
                </Link>
                {result.finalist && <p className="truncate text-[11px] text-muted">Finaliste : {result.finalist.name}</p>}
            </div>
        </div>
    );
}

export default function PastList({ entries, year, isCurrentYear }: { entries: CalendarEntry[]; year: number; isCurrentYear: boolean }) {
    return (
        <section aria-labelledby="past-title" className="flex flex-col gap-4 md:gap-6">
            <h2 id="past-title" className="font-display text-2xl font-bold text-ink md:text-4xl">
                {isCurrentYear ? "La saison, tournoi par tournoi" : `Tournois · ${year}`}
            </h2>

            {entries.length === 0 ? (
                <p className="rounded-2xl bg-white p-5 text-[13px] text-muted">Aucun tournoi terminé pour cette saison.</p>
            ) : (
                <ol className="flex flex-col gap-3 md:gap-4">
                    {entries.map((entry) => {
                        const slam = findSlam(entry.id);
                        const surface = tournamentSurface(entry.name, entry.tours[0]);

                        return (
                            <li
                                key={entry.id}
                                className={`grid gap-5 rounded-2xl bg-white p-5 md:grid-cols-[1fr_1fr_auto] md:items-center md:gap-8 md:px-6 ${
                                    entry.major ? "border border-ink/10 md:py-10" : "md:py-6"
                                }`}
                            >
                                <div className="flex flex-col gap-1.5">
                                    {entry.major && <p className="font-display text-[10px] font-bold text-brand-deep uppercase">Grand Chelem</p>}
                                    <h3 className={`font-display font-bold text-brand-deep ${entry.major ? "text-2xl md:text-[28px]" : "text-lg md:text-xl"}`}>
                                        {slam?.name ?? entry.name}
                                    </h3>
                                    <p className="text-[11px] text-muted">{longDates(entry)}</p>
                                    <SurfaceDot surface={surface} />
                                </div>

                                <div className="flex flex-col gap-4">
                                    {entry.results.map((result) => (
                                        <Winner key={result.tour} result={result} />
                                    ))}
                                </div>

                                <Link
                                    href={`/tournois/${entry.id}?circuit=${entry.tours[0]}`}
                                    className="flex min-h-11 items-center justify-center rounded-full bg-brand-deep px-6 text-xs font-bold text-white transition-colors hover:bg-brand md:w-40"
                                >
                                    Voir le tableau
                                </Link>
                            </li>
                        );
                    })}
                </ol>
            )}
        </section>
    );
}
