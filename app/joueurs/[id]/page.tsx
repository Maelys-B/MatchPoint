import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { getAthlete, headshotUrl } from "@/lib/espn";
import Portrait from "@/components/Portrait";
import { countryName } from "@/lib/data/countries";
import Loading from "@/components/Loading";
import { toQuery, toTour } from "@/lib/params";
import { getRanks } from "@/app/h2h/_lib/players";
import { h2hHref } from "@/app/h2h/_lib/params";
import SeasonStats from "./_components/SeasonStats";
import NextTournament from "./_components/NextTournament";
import { toPosition } from "./_lib/history";
import PlayerSearch from "./_components/PlayerSearch";
import PlayerSearchResults from "./_components/PlayerSearchResults";

type PlayerProps = Pick<PageProps<"/joueurs/[id]">, "params" | "searchParams">;

const HANDS: Record<string, string> = {
    Right: "Droite",
    Left: "Gauche",
};

export default function PlayerPage({ params, searchParams }: PageProps<"/joueurs/[id]">) {
    return (
        <section className="page-container flex flex-col gap-16 pt-6 pb-16 md:gap-8 md:pt-10 md:pb-24">
            <Suspense fallback={<Loading />}>
                <Player params={params} searchParams={searchParams} />
            </Suspense>
        </section>
    );
}

async function Player({ params, searchParams }: PlayerProps) {
    const { id } = await params;
    const search = await searchParams;
    const tour = toTour(search.circuit);
    const query = toQuery(search.q);

    const athlete = await getAthlete(tour, id).catch(() => null);
    if (!athlete) {
        notFound();
    }

    const ranks = await getRanks(tour);
    const rank = ranks.find((entry) => entry.athlete.id === id);

    const country = rank ? countryName(rank.athlete.flagAltText) : undefined;
    const hand = athlete.hand?.displayValue;
    const details = [
        { label: "Âge", value: athlete.age ? `${athlete.age} ans` : undefined },
        { label: "Taille", value: athlete.height ? `${Math.round(athlete.height * 2.54)} cm` : undefined },
        { label: "Main", value: hand ? (HANDS[hand] ?? hand) : undefined },
    ];

    return (
        <>
            <div className="flex flex-col gap-6 md:gap-8">
                <PlayerSearch key={query} id={id} tour={tour} query={query} />

                {query && (
                    <Suspense fallback={<Loading />}>
                        <PlayerSearchResults query={query} />
                    </Suspense>
                )}
            </div>

            <article className="flex flex-col gap-6 md:flex-row md:items-center md:gap-10 lg:gap-16">
                <span className="relative aspect-16/15 w-full shrink-0 overflow-hidden rounded-2xl bg-brand md:w-80 lg:w-120 [&>img]:size-full [&>img]:object-cover [&>img]:object-bottom">
                    <Portrait
                        src={rank?.athlete.headshot ?? headshotUrl(id)}
                        size={480}
                        fallback={
                            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[95%] w-full text-brand-deep">
                                <path
                                    fill="currentColor"
                                    d="M50 14c-10 0-17 8-17 19 0 8 4 15 9 18v6c-14 3-28 11-32 25-1 5-2 11-2 18h84c0-7-1-13-2-18-4-14-18-22-32-25v-6c5-3 9-10 9-18 0-11-7-19-17-19z"
                                />
                            </svg>
                        }
                    />
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-brand to-transparent" />
                </span>

                <div className="flex min-w-0 flex-1 flex-col gap-5 md:gap-6">
                    <p className="font-display text-[11px] font-bold text-brand-deep uppercase md:text-xs">
                        {rank ? (
                            <>
                                <span className="sr-only">{tour.toUpperCase()} n° </span>
                                {String(rank.current).padStart(2, "0")} · {country}
                            </>
                        ) : (
                            `${ranks.length > 0 ? "Hors top 150" : "Classement indisponible"} · ${tour.toUpperCase()}`
                        )}
                    </p>

                    <h1 className="font-display text-5xl leading-[1.05] font-bold wrap-break-word text-ink md:text-6xl lg:text-[88px] lg:leading-none">
                        {athlete.firstName}
                        <br />
                        {athlete.lastName}
                    </h1>

                    <dl className="grid grid-cols-3 gap-4">
                        {details.map((detail) => (
                            <div key={detail.label} className="flex flex-col gap-1">
                                <dt className="text-[11px] text-muted uppercase">{detail.label}</dt>
                                <dd className="font-display text-lg font-bold text-ink md:text-2xl">{detail.value ?? "—"}</dd>
                            </div>
                        ))}
                    </dl>

                    {(rank || athlete.debutYear) && (
                        <p className="text-[13px] text-muted">
                            {[country, athlete.debutYear && `Professionnel depuis ${athlete.debutYear}`]
                                .filter(Boolean)
                                .join(" · ")}
                        </p>
                    )}

                    <Link
                        href={h2hHref({ tour, first: id, replace: 2 })}
                        className="flex min-h-11 w-fit items-center gap-2 rounded-full bg-brand-deep px-5 font-display text-[13px] font-semibold text-white transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                        Comparer avec…
                        <ArrowUpRight aria-hidden="true" className="size-4" />
                    </Link>

                    <Suspense fallback={null}>
                        <NextTournament tour={tour} id={id} />
                    </Suspense>
                </div>
            </article>

            <Suspense fallback={<Loading />}>
                <SeasonStats tour={tour} id={id} position={toPosition(search.tournoi)} />
            </Suspense>
        </>
    );
}
