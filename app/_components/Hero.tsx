import Link from "next/link";
import { connection } from "next/server";
import { getRankings } from "@/lib/espn";
import { getNextSlam, toDayKey } from "@/lib/slams";
import { headline, otherTour, playerOfTheDay, tourOfTheDay } from "../_lib/home";
import PlayerOfTheDay from "./PlayerOfTheDay";

export default async function Hero() {
    await connection();
    const today = toDayKey(new Date(), "Europe/Paris");
    const dayTour = tourOfTheDay(today);
    const titleTour = otherTour(dayTour);

    const [slam, dayRankings, titleRankings] = await Promise.all([
        getNextSlam(today).catch(() => null),
        getRankings(dayTour),
        getRankings(titleTour),
    ]);

    const titleRanks = titleRankings.rankings[0].ranks;
    const { eyebrow, title, subtitle } = headline(today, slam, titleRanks);
    const player = playerOfTheDay(today, dayRankings.rankings[0].ranks);

    return (
        <section aria-labelledby="home-title" className="grid gap-8 md:grid-cols-2 md:items-center lg:gap-16">
            <div className="flex flex-col gap-4 md:gap-6">
                <div className="flex flex-col gap-2">
                    <p className="text-[11px] text-muted uppercase">Le grand rendez-vous</p>
                    {eyebrow && <p className="text-[11px] font-bold text-brand-deep uppercase">{eyebrow}</p>}
                </div>
                <h1 id="home-title" className="font-display text-[32px] leading-[1.1] font-bold text-ink md:text-4xl lg:text-[52px]">
                    {title}
                </h1>
                {subtitle && (
                    <p className="text-sm text-muted md:text-base">
                        {subtitle} <span className="sr-only">Classement {titleTour.toUpperCase()}.</span>
                    </p>
                )}
                <Link
                    href={`/classement?circuit=${titleTour}`}
                    className="flex min-h-11 w-fit items-center gap-2 rounded-full bg-brand-deep px-5 text-sm font-semibold text-white hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Voir le classement {titleTour.toUpperCase()} <span aria-hidden="true">↗</span>
                </Link>
            </div>
            {player && <PlayerOfTheDay rank={player} tour={dayTour} />}
        </section>
    );
}
