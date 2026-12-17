import Link from "next/link";
import { findSlam } from "@/lib/slams";
import { SURFACE_LABELS, tournamentSurface } from "@/lib/data/tournaments";
import { categoryLabel, isOngoing, shortDates, type CalendarEntry } from "../_lib/calendar";
import { drawHref } from "../[id]/_lib/href";

const SURFACE_PILLS = {
    hard: "bg-hard/10",
    clay: "bg-clay/10",
    grass: "bg-grass/10",
};

const buttonClass =
    "flex min-h-11 items-center justify-center rounded-full border border-brand-deep px-8 text-xs font-bold text-brand-deep transition-colors hover:bg-brand-deep hover:text-white";

export default function UpcomingList({
    entries,
    today,
    moreHref,
    lessHref,
}: {
    entries: CalendarEntry[];
    today: string;
    moreHref?: string;
    lessHref?: string;
}) {
    return (
        <section aria-labelledby="upcoming-title" className="flex flex-col gap-4 md:gap-6">
            <h2 id="upcoming-title" className="font-display text-2xl font-bold text-ink md:text-4xl">
                À venir
            </h2>

            {entries.length === 0 ? (
                <p className="rounded-2xl bg-white p-5 text-[13px] text-muted">Aucun tournoi annoncé pour le moment.</p>
            ) : (
                <ol className="flex flex-col gap-3">
                    {entries.map((entry) => {
                        const slam = findSlam(entry.id);
                        const surface = tournamentSurface(entry.name, entry.tours[0]);
                        const city = slam?.city ?? entry.city;

                        return (
                            <li
                                key={entry.id}
                                className="relative grid items-center gap-x-4 gap-y-3 rounded-2xl bg-white p-5 transition-shadow hover:ring-2 hover:ring-brand has-focus-visible:ring-2 has-focus-visible:ring-brand md:grid-cols-[180px_1fr_auto] md:px-6 md:py-7"
                            >
                                <p className="flex items-center gap-2 font-display text-[13px] font-bold text-brand-deep">
                                    {shortDates(entry)}
                                    {isOngoing(entry, today) && (
                                        <span className="rounded-full bg-live px-2 py-0.5 font-sans text-[11px] font-normal text-white">En cours</span>
                                    )}
                                </p>
                                <div className="flex min-w-0 flex-col gap-1">
                                    <h3
                                        className={`font-display font-bold text-ink ${entry.major ? "text-2xl md:text-[28px]" : "text-lg md:text-[22px]"}`}
                                    >
                                        <Link
                                            href={drawHref(entry.id, entry.tours[0])}
                                            className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
                                        >
                                            {slam?.name ?? entry.name}
                                        </Link>
                                    </h3>
                                    {city && <p className="text-[11px] text-muted">{city}</p>}
                                    <p className="text-[10px] text-muted uppercase">{categoryLabel(entry)}</p>
                                </div>
                                <p className={`justify-self-start rounded-full px-3 py-1 text-[11px] text-ink md:justify-self-auto ${SURFACE_PILLS[surface]}`}>
                                    <span className="sr-only">Surface : </span>
                                    {SURFACE_LABELS[surface]}
                                </p>
                            </li>
                        );
                    })}
                </ol>
            )}

            {(moreHref || lessHref) && (
                <div className="flex flex-wrap justify-center gap-3">
                    {lessHref && (
                        <Link href={lessHref} scroll={false} className={buttonClass}>
                            Voir moins
                        </Link>
                    )}
                    {moreHref && (
                        <Link href={moreHref} scroll={false} className={buttonClass}>
                            Voir plus
                        </Link>
                    )}
                </div>
            )}
        </section>
    );
}
