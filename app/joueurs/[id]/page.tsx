import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getAthlete, getRankings } from "@/lib/espn";
import Portrait from "@/components/Portrait";
import Loading from "@/components/Loading";
import { toQuery, toTour } from "@/lib/params";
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
        <section className="page-container flex flex-col gap-6 pt-6 pb-16 md:gap-8 md:pt-10 md:pb-24">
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

    const rankings = await getRankings(tour);
    const rank = rankings.rankings[0].ranks.find((entry) => entry.athlete.id === id);

    const hand = athlete.hand?.displayValue;
    const details = [
        { label: "Âge", value: athlete.age ? `${athlete.age} ans` : undefined },
        { label: "Taille", value: athlete.height ? `${Math.round(athlete.height * 2.54)} cm` : undefined },
        { label: "Main", value: hand ? (HANDS[hand] ?? hand) : undefined },
    ];

    return (
        <>
            <PlayerSearch key={query} id={id} tour={tour} query={query} />

            {query && (
                <Suspense fallback={<Loading />}>
                    <PlayerSearchResults query={query} />
                </Suspense>
            )}

            <nav aria-label="Fil d'Ariane" className="text-[11px] text-muted uppercase">
                <ol className="flex flex-wrap gap-1.5">
                    <li>
                        <Link href={`/classement?circuit=${tour}`} className="hover:text-brand-deep">
                            Classement
                        </Link>
                    </li>
                    <li aria-hidden="true">/</li>
                    <li aria-current="page" className="text-ink">
                        {athlete.displayName}
                    </li>
                </ol>
            </nav>

            <article className="flex flex-col gap-6 md:flex-row md:items-center md:gap-12">
                <span className="mx-auto size-48 shrink-0 overflow-hidden rounded-2xl bg-white md:mx-0 md:size-80 [&>img]:size-full [&>img]:object-contain">
                    <Portrait src={rank?.athlete.headshot} size={320} />
                </span>

                <div className="flex flex-col gap-4 md:gap-6">
                    <p className="flex items-center gap-2 text-[11px] text-muted uppercase md:text-[13px]">
                        {rank ? (
                            <>
                                <span className="font-display font-bold text-brand-deep">
                                    n° {String(rank.current).padStart(2, "0")} {tour.toUpperCase()}
                                </span>
                                <span aria-hidden="true">·</span>
                                <Image
                                    src={rank.athlete.flag}
                                    alt=""
                                    width={20}
                                    height={12}
                                    className="h-3 w-5 object-cover"
                                />
                                <span>{rank.athlete.flagAltText}</span>
                            </>
                        ) : (
                            <span>Hors top 150 · {tour.toUpperCase()}</span>
                        )}
                    </p>

                    <h1 className="flex flex-col font-display leading-[1.05] font-bold text-ink">
                        <span className="text-3xl md:text-5xl">{athlete.firstName}</span>
                        <span className="text-4xl md:text-6xl">{athlete.lastName}</span>
                    </h1>

                    <dl className="flex gap-8 md:gap-12">
                        {details.map((detail) => (
                            <div key={detail.label} className="flex flex-col gap-1">
                                <dt className="text-[11px] text-muted uppercase">{detail.label}</dt>
                                <dd className="font-display text-lg font-bold text-ink md:text-2xl">{detail.value ?? "—"}</dd>
                            </div>
                        ))}
                    </dl>

                    {athlete.debutYear && (
                        <p className="text-[13px] text-muted">Professionnel depuis {athlete.debutYear}</p>
                    )}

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
