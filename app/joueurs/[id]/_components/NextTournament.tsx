import { getScoreboard, type Tour } from "@/lib/espn";
import { findNextTournament } from "../_lib/nextTournament";

const dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });

export default async function NextTournament({ tour, id }: { tour: Tour; id: string }) {
    const scoreboard = await getScoreboard(tour).catch(() => null);
    const next = scoreboard ? findNextTournament(scoreboard, id) : { status: "unknown" as const };

    if (next.status === "unknown") {
        return <p className="text-[13px] text-muted">Prochain tournoi non annoncé</p>;
    }

    return (
        <p className="flex flex-wrap items-center gap-2 text-[13px] text-ink">
            {next.status === "live" && (
                <span className="rounded-full bg-brand-deep px-2 py-0.5 text-[11px] font-bold text-white uppercase">
                    En direct
                </span>
            )}
            {next.status === "upcoming" ? (
                <span>
                    <span className="text-muted">Prochain tournoi :</span> {next.tournament} ·{" "}
                    {dateFormat.format(new Date(next.date))}
                </span>
            ) : (
                <span>
                    <span className="text-muted">En cours :</span> {next.tournament} · {next.round}
                </span>
            )}
        </p>
    );
}
