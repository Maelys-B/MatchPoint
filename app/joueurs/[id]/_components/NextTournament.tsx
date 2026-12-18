import Link from "next/link";
import { getScoreboard, type Tour } from "@/lib/espn";
import { drawHref, matchHref } from "@/app/tournois/[id]/_lib/href";
import { findNextTournament } from "../_lib/nextTournament";

const dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });

const cardClass = "flex flex-col gap-3 rounded-2xl bg-white p-4 md:p-5";

const buttonClass =
    "flex min-h-11 items-center justify-center rounded-full px-5 font-display text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export default async function NextTournament({ tour, id }: { tour: Tour; id: string }) {
    const scoreboard = await getScoreboard(tour).catch(() => null);
    const next = scoreboard ? findNextTournament(scoreboard, id) : { status: "unknown" as const };

    if (next.status === "unknown") {
        return (
            <div className={cardClass}>
                <p className="text-[13px] text-muted">Prochain tournoi non annoncé</p>
            </div>
        );
    }

    return (
        <div className={cardClass}>
            <p className="text-[11px] font-bold text-brand-deep uppercase">
                {next.status === "upcoming" ? "Prochain tournoi" : "En cours"}
            </p>
            {next.status === "live" && (
                <p className="self-start rounded-full bg-live px-2 py-0.5 text-[11px] text-white">En direct</p>
            )}
            <p className="font-display text-base font-bold text-ink md:text-lg">
                {next.tournament} ·{" "}
                {next.status === "upcoming" ? `dès le ${dateFormat.format(new Date(next.date))}` : next.round}
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
                {next.status === "live" && (
                    <Link href={matchHref(next.eventId, tour, next.matchId)} className={`${buttonClass} bg-brand text-white hover:bg-brand-deep sm:min-w-52`}>
                        Voir le match
                    </Link>
                )}
                <Link href={drawHref(next.eventId, tour)} className={`${buttonClass} border border-ink text-ink hover:bg-brand-soft`}>
                    Voir le tableau
                </Link>
            </div>
        </div>
    );
}
