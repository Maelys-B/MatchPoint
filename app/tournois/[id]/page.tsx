import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Loading from "@/components/Loading";
import AutoRefresh from "@/components/AutoRefresh";
import { toTour } from "@/lib/params";
import { findSlam, toDayKey } from "@/lib/slams";
import { SURFACE_LABELS, tournamentSurface } from "@/lib/data/tournaments";
import { categoryLabel, isOngoing, longDates } from "../_lib/calendar";
import { toRoundIndex, visibleRounds } from "./_lib/draw";
import { getTournament } from "./_lib/tournament";
import { drawHref } from "./_lib/href";
import Bracket from "./_components/Bracket";
import NextUp from "./_components/NextUp";

type TournamentProps = Pick<PageProps<"/tournois/[id]">, "params" | "searchParams">;

const pillClass =
    "flex min-h-11 items-center justify-center rounded-full bg-white px-4 text-[13px] text-ink transition-colors hover:text-brand-deep aria-[current=page]:bg-brand-deep aria-[current=page]:text-white";

export default function TournamentPage({ params, searchParams }: PageProps<"/tournois/[id]">) {
    return (
        <section className="page-container flex flex-col gap-16 pt-6 pb-16 md:pt-10 md:pb-24">
            <Suspense fallback={<Loading />}>
                <Tournament params={params} searchParams={searchParams} />
            </Suspense>
        </section>
    );
}

async function Tournament({ params, searchParams }: TournamentProps) {
    await connection();
    const { id } = await params;
    const search = await searchParams;

    const tournament = await getTournament(id, toTour(search.circuit));
    if (!tournament) {
        notFound();
    }

    const { entry, tour, rounds } = tournament;
    const selected = toRoundIndex(search.tour, rounds);
    const shown = rounds.length > 0 ? visibleRounds(rounds, selected).length : 0;

    const live = isOngoing(entry, toDayKey(new Date(), "Europe/Paris"));
    const slam = findSlam(id);
    const city = slam?.city ?? entry.city ?? entry.name;
    const details = [categoryLabel(entry), SURFACE_LABELS[tournamentSurface(entry.name, tour)], longDates(entry)];

    return (
        <>
            {live && <AutoRefresh />}
            <header className="flex flex-col gap-6 md:gap-8">
                <div className="flex flex-col gap-4">
                    <p className="text-[11px] text-muted uppercase">{live ? "Le tableau en direct" : "Le tableau"}</p>
                    <h1 className="font-display text-[44px] leading-[1.05] font-bold wrap-break-word text-ink md:text-[64px]">
                        {city}.
                    </h1>
                    <p className="text-[13px] text-muted">{details.join(" · ")}</p>
                    {city !== entry.name && <p className="text-[11px] text-muted">{entry.name}</p>}
                </div>

                {entry.tours.length > 1 && (
                    <nav aria-label="Circuit">
                        <ul className="flex flex-wrap gap-2">
                            {entry.tours.map((candidate) => (
                                <li key={candidate}>
                                    <Link
                                        href={drawHref(id, candidate)}
                                        scroll={false}
                                        aria-current={candidate === tour ? "page" : undefined}
                                        className={pillClass}
                                    >
                                        {candidate.toUpperCase()}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
            </header>

            {rounds.length === 0 ? (
                <p className="rounded-2xl bg-white p-5 text-[13px] text-muted">Le tableau de ce tournoi n&apos;est pas encore disponible.</p>
            ) : (
                <section aria-labelledby="draw-title" className="flex flex-col gap-4 md:gap-6">
                    <h2 id="draw-title" className="sr-only">
                        Tableau du simple {tour.toUpperCase()}
                    </h2>
                    <nav aria-label="Tours du tableau">
                        <ul className="grid grid-cols-3 gap-2 md:flex md:flex-wrap">
                            {rounds.map((round, index) => (
                                <li key={round.key}>
                                    <Link
                                        href={drawHref(id, tour, round.key)}
                                        scroll={false}
                                        aria-current={index === selected ? "page" : undefined}
                                        className={pillClass}
                                    >
                                        {round.short}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <p className="text-[11px] text-muted">
                        {shown > 1 && <span className="hidden lg:inline">{shown} tours affichés à la fois · </span>}
                        Sélectionnez un match pour voir sa fiche
                        {shown === 1 && rounds[selected].bracket && " · L'arbre s'affichera quand les adversaires du tour suivant seront connus"}
                    </p>
                    <Bracket rounds={rounds} selected={selected} id={id} tour={tour} />
                </section>
            )}

            <NextUp rounds={rounds} />
        </>
    );
}
