import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { daysBetween, findSlam } from "@/lib/slams";
import { isOngoing, slamDates, startDay, type CalendarEntry } from "../_lib/calendar";

export default function SlamHero({ entry, today }: { entry: CalendarEntry; today: string }) {
    const slam = findSlam(entry.id);
    const ongoing = isOngoing(entry, today);
    const days = daysBetween(today, startDay(entry));

    return (
        <section
            aria-labelledby="slam-title"
            className="grid gap-8 rounded-2xl bg-brand-deep p-6 text-white md:grid-cols-[1fr_auto] md:gap-12 md:p-10"
        >
            <div className="flex flex-col gap-4">
                <p className="text-[11px] text-ball uppercase">Grand Chelem {String(slam?.number ?? 1).padStart(2, "0")} / 04</p>
                <h2 id="slam-title" className="font-display text-4xl leading-[1.05] font-bold md:text-6xl">
                    {slam?.name ?? entry.name}
                </h2>
                <p className="text-[11px] uppercase">
                    {slamDates(entry)} · {slam?.city ?? entry.city}
                </p>
                {slam && <p className="max-w-80 text-[13px] text-white/80">{slam.tagline}</p>}
                <Link
                    href={`/tournois/${entry.id}?circuit=${entry.tours[0]}`}
                    className="mt-2 flex min-h-11 items-center gap-2 self-start rounded-full border border-white/60 px-4 text-xs transition-colors hover:bg-white hover:text-brand-deep"
                >
                    Voir le tournoi
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
            </div>

            <div className="flex flex-col gap-2 md:items-start md:pt-2">
                {ongoing ? (
                    <p className="font-display text-5xl font-bold text-ball md:text-7xl">En cours</p>
                ) : (
                    <>
                        <p className="font-display text-6xl leading-none font-bold text-ball md:text-[96px]">
                            <span aria-hidden="true">J–{days}</span>
                            <span className="sr-only">
                                Dans {days} jour{days > 1 ? "s" : ""}
                            </span>
                        </p>
                        <p className="text-[11px] text-white/80 uppercase">Avant le premier service</p>
                    </>
                )}
            </div>
        </section>
    );
}
