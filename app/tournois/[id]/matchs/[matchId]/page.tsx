import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Loading from "@/components/Loading";
import AutoRefresh from "@/components/AutoRefresh";
import type { DrawMatch, DrawPlayer } from "@/lib/espn";
import { toTour } from "@/lib/params";
import { findSlam, toDayKey } from "@/lib/slams";
import { SURFACE_LABELS, tournamentSurface, type Surface } from "@/lib/data/tournaments";
import { categoryLabel, isOngoing } from "../../../_lib/calendar";
import { matchEnding } from "../../_lib/draw";
import { drawHref } from "../../_lib/href";
import { getTournament } from "../../_lib/tournament";
import { findMatch, matchDate, matchStatus, roundName, setsWon, type MatchStatus } from "./_lib/match";
import Scoreboard from "./_components/Scoreboard";
import PlayerPath from "./_components/PlayerPath";
import ProfileComparison from "./_components/ProfileComparison";

type MatchProps = Pick<PageProps<"/tournois/[id]/matchs/[matchId]">, "params" | "searchParams">;

const SURFACE_DOTS: Record<Surface, string> = {
    hard: "bg-hard",
    clay: "bg-clay",
    grass: "bg-grass",
};

const STATUS_BADGES: Record<MatchStatus, { label: string; className: string }> = {
    live: { label: "En direct", className: "bg-live text-white" },
    finished: { label: "Terminé", className: "bg-brand-deep text-white" },
    upcoming: { label: "À venir", className: "bg-white text-brand-deep" },
};

const buttonClass =
    "flex min-h-13 items-center rounded-full px-5 font-display text-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:min-w-80";

function resultLine(match: DrawMatch) {
    const winner = match.players.find((player) => player?.winner);
    if (!winner) {
        return undefined;
    }
    const ending = matchEnding(match);
    if (ending) {
        return `Victoire de ${winner.fullName} · ${ending}`;
    }
    const [first, second] = setsWon(match);
    const [won, lost] = match.players[0]?.id === winner.id ? [first, second] : [second, first];
    return `Victoire de ${winner.fullName} · ${won} set${won > 1 ? "s" : ""} à ${lost}`;
}

export default function MatchPage({ params, searchParams }: PageProps<"/tournois/[id]/matchs/[matchId]">) {
    return (
        <section className="page-container flex flex-col gap-16 pt-6 pb-16 md:pt-10 md:pb-24">
            <Suspense fallback={<Loading />}>
                <Match params={params} searchParams={searchParams} />
            </Suspense>
        </section>
    );
}

async function Match({ params, searchParams }: MatchProps) {
    await connection();
    const { id, matchId } = await params;
    const search = await searchParams;

    const tournament = await getTournament(id, toTour(search.circuit));
    const found = tournament && findMatch(tournament.rounds, matchId);
    if (!tournament || !found) {
        notFound();
    }

    const { entry, tour, rounds } = tournament;
    const { match, round } = found;
    const status = matchStatus(match);
    const badge = STATUS_BADGES[status];
    const slam = findSlam(id);
    const name = slam?.name ?? entry.name;
    const city = slam?.city ?? entry.city ?? entry.name;
    const surface = tournamentSurface(entry.name, tour);
    const details = [categoryLabel(entry), roundName(round), matchDate(match)].filter(Boolean);
    const result = status === "finished" ? resultLine(match) : undefined;
    const players = match.players.filter((player): player is DrawPlayer => player !== null);
    const server = status === "live" ? players.find((player) => player.serving) : undefined;
    const followLive = status === "live" || (status === "upcoming" && isOngoing(entry, toDayKey(new Date(), "Europe/Paris")));

    return (
        <>
            {followLive && <AutoRefresh />}
            <header className="flex flex-col gap-5">
                <Link
                    href={drawHref(id, tour, round.key)}
                    className="flex min-h-11 w-fit items-center gap-2 rounded-full border border-ink px-4 font-display text-sm font-semibold text-ink transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:min-w-65"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Retour au tableau
                </Link>

                <nav aria-label="Fil d'Ariane">
                    <ol className="flex flex-wrap gap-2 text-[11px] text-muted uppercase">
                        <li>
                            <Link href="/tournois" className="hover:text-brand-deep hover:underline">
                                Tournois
                            </Link>
                        </li>
                        <li aria-hidden="true">/</li>
                        <li>
                            <Link href={drawHref(id, tour)} className="hover:text-brand-deep hover:underline">
                                {city}
                            </Link>
                        </li>
                        <li aria-hidden="true">/</li>
                        <li aria-current="page">Match</li>
                    </ol>
                </nav>

                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <h1 className="font-display text-[32px] leading-[1.1] font-bold wrap-break-word text-ink md:text-5xl">{name}</h1>
                    <p className="flex min-h-10 w-fit shrink-0 items-center gap-2 rounded-full bg-white px-4 text-[13px] text-brand-deep md:min-w-28">
                        <span aria-hidden="true" className={`size-2 rounded-full ${SURFACE_DOTS[surface]}`} />
                        <span className="sr-only">Surface : </span>
                        {SURFACE_LABELS[surface]}
                    </p>
                </div>

                <p className="text-[13px] text-muted md:text-sm">{details.join(" · ")}</p>
                <p className={`w-fit rounded-full px-3 py-1.5 font-display text-[11px] font-bold uppercase ${badge.className}`}>{badge.label}</p>
            </header>

            <div className="-mt-6 flex flex-col gap-4 md:-mt-8">
                <Scoreboard match={match} status={status} tour={tour} />
                {result && <p className="text-[13px] text-brand-deep">{result}</p>}
                {server && <p className="text-[13px] text-brand-deep">Balle jaune : {server.name} au service.</p>}
                {status === "upcoming" && <p className="text-[13px] text-muted">Le score s&apos;affichera dès le début du match.</p>}
            </div>

            <PlayerPath id={id} tour={tour} rounds={rounds} match={match} status={status} />

            {players.length === 2 && (
                <Suspense fallback={<Loading />}>
                    <ProfileComparison players={players} tour={tour} />
                </Suspense>
            )}

            <div className="flex flex-col gap-4 md:flex-row md:flex-wrap">
                {players.length === 2 && (
                    <Link
                        href={`/h2h?joueur1=${players[0].id}&joueur2=${players[1].id}&circuit=${tour}`}
                        className={`${buttonClass} bg-brand text-white hover:bg-brand-deep`}
                    >
                        Voir le face-à-face complet
                    </Link>
                )}
                <Link href={drawHref(id, tour, round.key)} className={`${buttonClass} border border-ink text-ink hover:bg-white`}>
                    Voir le tableau du tournoi
                </Link>
            </div>
        </>
    );
}
