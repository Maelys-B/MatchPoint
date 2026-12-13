import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import Form from "next/form";
import { connection } from "next/server";
import { getRankings, getAthlete, type Tour, searchPlayers } from "@/lib/espn";
import type { EspnRank } from "@/lib/types/espn";
import Portrait from "@/components/Portrait";
import CountrySelect from "@/components/CountrySelect";
import Loading from "@/components/Loading";


type SearchParams = PageProps<"/classement">["searchParams"];

function toTour(value: string | string[] | undefined): Tour {
    const tour = Array.isArray(value) ? value[0] : value;
    return tour === "wta" ? "wta" : "atp";
}

function toCountry(value: string | string[] | undefined): string | undefined {
    const country = Array.isArray(value) ? value[0] : value;
    return country || undefined;
}

function toQuery(value: string | string[] | undefined): string | undefined {
    const query = (Array.isArray(value) ? value[0] : value)?.trim();
    return query || undefined;
}

const PLAYERS_PER_PAGE = 15;

function toPage(value: string | string[] | undefined, pageCount: number): number {
    const page = Number(Array.isArray(value) ? value[0] : value);
    return Number.isInteger(page) && page >= 1 ? Math.min(page, pageCount) : 1;
}

function visiblePages(page: number, pageCount: number): (number | "…")[] {
    const pages = [...new Set([1, page - 1, page, page + 1, pageCount])]
        .filter((pageNumber) => pageNumber >= 1 && pageNumber <= pageCount)
        .sort((a, b) => a - b);

    return pages.flatMap((pageNumber, index) =>
        index > 0 && pageNumber - pages[index - 1] > 1 ? ["…" as const, pageNumber] : [pageNumber],
    );
}

function Pagination({
    page,
    pageCount,
    total,
    pageHref,
}: {
    page: number;
    pageCount: number;
    total: number;
    pageHref: (pageNumber: number) => string;
}) {
    const start = (page - 1) * PLAYERS_PER_PAGE + 1;
    const end = Math.min(page * PLAYERS_PER_PAGE, total);
    const arrowClass =
        "flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-brand-soft";

    return (
        <div className="flex items-center justify-between gap-4">
            <p className="text-[13px] text-muted">
                {start}–{end} sur {total} {total > 1 ? "joueurs" : "joueur"}
            </p>

            {pageCount > 1 && (
                <nav aria-label="Pages du classement" className="flex items-center gap-1 rounded-full bg-white p-1.5 text-[13px]">
                    {page > 1 && (
                        <Link href={pageHref(page - 1)} scroll={false} className={arrowClass}>
                            <span aria-hidden="true">←</span>
                            <span className="sr-only">Page précédente</span>
                        </Link>
                    )}

                    <span className="px-2 text-ink md:hidden">
                        {page} / {pageCount}
                    </span>

                    <ul className="hidden items-center gap-1 md:flex">
                        {visiblePages(page, pageCount).map((pageNumber, index) =>
                            pageNumber === "…" ? (
                                <li key={`ellipsis-${index}`} aria-hidden="true" className="px-1 text-muted">
                                    …
                                </li>
                            ) : (
                                <li key={pageNumber}>
                                    <Link
                                        href={pageHref(pageNumber)}
                                        scroll={false}
                                        aria-current={pageNumber === page ? "page" : undefined}
                                        className="flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-brand-soft aria-[current=page]:bg-brand-deep aria-[current=page]:font-bold aria-[current=page]:text-white"
                                    >
                                        <span className="sr-only">Page </span>
                                        {pageNumber}
                                    </Link>
                                </li>
                            ),
                        )}
                    </ul>

                    {page < pageCount && (
                        <Link href={pageHref(page + 1)} scroll={false} className={arrowClass}>
                            <span aria-hidden="true">→</span>
                            <span className="sr-only">Page suivante</span>
                        </Link>
                    )}
                </nav>
            )}
        </div>
    );
}

function trend(value: string): number {
    const places = Number(value);
    return Number.isNaN(places) ? 0 : places;
}

function RankChange({ places }: { places: number }) {
    if (places === 0) {
        return (
            <span className="text-muted">
                <span aria-hidden="true">–</span>
                <span className="sr-only">stable</span>
            </span>
        );
    }

    const isUp = places > 0;
    const count = Math.abs(places);

    return (
        <span className={`font-bold ${isUp ? "text-grass" : "text-red-600"}`}>
            <span aria-hidden="true">
                {isUp ? "▲" : "▼"}
                {count}
            </span>
            <span className="sr-only">
                {isUp ? "gagne" : "perd"} {count} {count > 1 ? "places" : "place"}
            </span>
        </span>
    );
}

function Podium({ players }: { players: EspnRank[] }) {
    return (
        <section aria-labelledby="podium-title">
            <h2 id="podium-title" className="sr-only">Podium</h2>
            <ol className="flex flex-col gap-2 md:flex-row md:gap-6">
                {players.map((rank, index) => (
                    <li
                        key={rank.athlete.id}
                        className={`flex items-center gap-3.5 rounded-2xl p-2 font-display font-bold leading-[1.1] md:flex-1 md:flex-col md:items-start md:gap-3 md:p-6 ${
                            index === 0 ? "bg-brand-deep text-white" : "bg-white text-ink"
                        }`}
                    >
                        <span
                            className={`w-8 shrink-0 self-start text-2xl md:w-auto md:text-5xl ${
                                index === 0 ? "text-ball" : "text-brand-deep"
                            }`}
                        >
                            {String(rank.current).padStart(2, "0")}
                        </span>
                        <span className="size-14 shrink-0 md:h-45 md:w-full [&>img]:size-full [&>img]:object-contain">
                            <Portrait src={rank.athlete.headshot} size={180} />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-1 md:w-full md:gap-3">
                            <span className="text-[15px] md:text-[27px]">
                                <span className="md:hidden">{rank.athlete.shortname}</span>
                                <span className="hidden md:inline">{rank.athlete.displayName}</span>
                            </span>
                            <span className="text-xs md:text-sm">
                                {rank.points.toLocaleString("fr-FR")}
                                <span className="hidden md:inline"> POINTS</span>
                            </span>
                        </span>
                    </li>
                ))}
            </ol>
        </section>
    );
}

function RaceToTheTop({ players, tourName }: { players: EspnRank[]; tourName: string }) {
    const leaderPoints = players[0].points;

    return (
        <section aria-labelledby="race-title" className="flex flex-col gap-6">
            <h2 id="race-title" className="font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[44px]">
                La course au trône
            </h2>
            <p className="text-[11px] text-muted">{tourName} · TOP 5 · Points et écart au n°1</p>
            <ol className="flex flex-col gap-6">
                {players.map((rank) => {
                    const gap = leaderPoints - rank.points;

                    return (
                        <li key={rank.athlete.id} className="flex flex-col gap-2">
                            <div className="flex items-baseline gap-2 md:gap-6">
                                <span className="w-6 shrink-0 text-[11px] text-muted">
                                    {String(rank.current).padStart(2, "0")}
                                </span>
                                <span className="min-w-0 flex-1 truncate font-display text-[15px] font-bold text-ink md:text-xl">
                                    {rank.athlete.lastName}
                                </span>
                                <span className="w-15 shrink-0 text-right font-display text-[15px] font-bold text-ink">
                                    {rank.points}
                                </span>
                                <span className="w-15 shrink-0 text-right text-[11px] text-muted md:w-25">
                                    {gap === 0 ? "Écart 0" : `−${gap}`}
                                </span>
                            </div>
                            <div aria-hidden="true" className="h-1.5">
                                <div
                                    className={`h-full rounded-full ${gap === 0 ? "bg-brand-deep" : "bg-brand"}`}
                                    style={{ width: `${(rank.points / leaderPoints) * 100}%` }}
                                />
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}

function PlayerHighlight({ rank, tour, children }: { rank: EspnRank; tour: Tour; children: React.ReactNode }) {
    return (
        <li className="flex items-center gap-4">
            <span className="size-12 shrink-0 overflow-hidden rounded-full bg-brand-soft md:size-14 [&>img]:size-full [&>img]:object-cover">
                <Portrait src={rank.athlete.headshot} size={56} />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-display text-base leading-tight font-bold text-ink md:text-[17px]">{rank.athlete.displayName}</span>
                <span className="text-xs text-ink md:text-[13px]">{children}</span>
                <span className="flex items-center gap-1.5 text-[11px] text-muted md:text-xs">
                    <Image
                        src={rank.athlete.flag}
                        alt={rank.athlete.flagAltText}
                        width={15}
                        height={9}
                        className="h-2.25 w-3.75 object-cover"
                    />
                    <span>
                        <span aria-hidden="true">{rank.athlete.citizenshipCountry}</span> · n° {rank.current} {tour.toUpperCase()}
                    </span>
                </span>
                <Link
                    href={`/joueurs/${rank.athlete.id}?circuit=${tour}`}
                    className="relative mt-0.5 w-fit font-display after:absolute after:-inset-x-1 after:-inset-y-1 after:content-[''] text-xs font-semibold text-brand-deep underline underline-offset-2 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Voir sa fiche<span className="sr-only"> de {rank.athlete.displayName}</span>
                </Link>
            </span>
        </li>
    );
}

function WeeklyMoves({ players, tour }: { players: EspnRank[]; tour: Tour }) {
    const movers = players.filter((rank) => trend(rank.trend) !== 0);

    const risers = movers
        .filter((rank) => trend(rank.trend) > 0)
        .sort((a, b) => trend(b.trend) - trend(a.trend))
        .slice(0, 1);

    const fallers = movers
        .filter((rank) => trend(rank.trend) < 0)
        .sort((a, b) => trend(a.trend) - trend(b.trend))
        .slice(0, 1);

    return (
        <section aria-labelledby="moves-title" className="flex flex-col gap-4 rounded-2xl bg-white p-5">
            <h2 id="moves-title" className="text-[11px] text-muted uppercase">
                Mouvements de la semaine
            </h2>
            {movers.length === 0 ? (
                <p className="text-[13px] text-muted">
                    Pas de mouvement cette semaine, le classement reprend en janvier.
                </p>
            ) : (
                <>
                    <ul className="flex flex-col gap-4">
                        {[...risers, ...fallers].map((rank) => (
                            <PlayerHighlight key={rank.athlete.id} rank={rank} tour={tour}>
                                <RankChange places={trend(rank.trend)} />
                                <span aria-hidden="true"> {Math.abs(trend(rank.trend)) > 1 ? "places" : "place"}</span> cette semaine
                            </PlayerHighlight>
                        ))}
                    </ul>
                    <p className="text-xs text-muted">Progressions et reculs dans le top 150.</p>
                </>
            )}
        </section>
    );
}

function todayInParis(): string {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Paris",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}

async function Birthdays({ players, tour }: { players: EspnRank[]; tour: Tour }) {
    await connection();
    const today = todayInParis();

    const athletes = await Promise.all(
        players.map((rank) => getAthlete(tour, rank.athlete.id).catch(() => null))
    );

    const birthdays = players
        .map((rank, index) => ({ rank, dateOfBirth: athletes[index]?.dateOfBirth }))
        .filter(({ dateOfBirth }) => dateOfBirth?.slice(5, 10) === today.slice(5, 10))
        .slice(0, 3)
        .map(({ rank, dateOfBirth }) => ({
            rank,
            age: Number(today.slice(0, 4)) - Number(dateOfBirth?.slice(0, 4)),
        }));

    return (
        <section aria-labelledby="birthdays-title" className="flex flex-col gap-4 rounded-2xl bg-white p-5">
            <h2 id="birthdays-title" className="text-[11px] text-muted uppercase">
                Anniversaires du jour
            </h2>
            {birthdays.length === 0 ? (
                <p className="text-[13px] text-muted">Aucun anniversaire aujourd&apos;hui</p>
            ) : (
                <ul className="flex flex-col gap-4">
                    {birthdays.map(({ rank, age }) => (
                        <PlayerHighlight key={rank.athlete.id} rank={rank} tour={tour}>
                            fête ses {age} ans aujourd&apos;hui
                        </PlayerHighlight>
                    ))}
                </ul>
            )}
        </section>
    );
}

function BirthdaysLoading() {
    return (
        <section aria-busy="true" className="flex flex-col gap-4 rounded-2xl bg-white p-5">
            <h2 className="text-[11px] text-muted uppercase">Anniversaires du jour</h2>
            <p className="text-[13px] text-muted">Service en cours…</p>
        </section>
    );
}

const TABS: { tour: Tour; label: string }[] = [
    { tour: "atp", label: "ATP" },
    { tour: "wta", label: "WTA" },
];

export default function RankingsPage({ searchParams }: PageProps<"/classement">) {
    return (
        <section className="page-container flex flex-col gap-10 pt-6 pb-16 md:gap-16 md:pt-10 md:pb-24">
            <Suspense fallback={<Loading />}>
                <Rankings searchParams={searchParams} />
            </Suspense>
        </section>
    );
}

async function Rankings({ searchParams }: { searchParams: SearchParams }) {
    const params = await searchParams;
    const tour = toTour(params.circuit);
    const country = toCountry(params.pays);
    const query = toQuery(params.q);

    const data = await getRankings(tour);
    const ranking = data.rankings[0];
    const players = ranking.ranks.slice(0, 150);

    const countries = [...new Set(players.map((rank) => rank.athlete.flagAltText))].sort((a, b) => a.localeCompare(b));

    const filteredPlayers = country ? players.filter((rank) => rank.athlete.flagAltText === country) : players;

    const searchResults = query ? players.filter((rank) => rank.athlete.displayName.toLowerCase().includes(query.toLowerCase())) : [];

    const searchResponse = query ? await searchPlayers(query) : { items: [] };
    const otherPlayers = searchResponse.items.filter((player) => player.league === tour && !player.isRetired && !searchResults.some((rank) => rank.athlete.id === player.id));

    const pageCount = Math.max(1, Math.ceil(filteredPlayers.length / PLAYERS_PER_PAGE));
    const page = toPage(params.page, pageCount);
    const pagePlayers = filteredPlayers.slice((page - 1) * PLAYERS_PER_PAGE, page * PLAYERS_PER_PAGE);

    function pageHref(pageNumber: number): string {
        const query = new URLSearchParams({ circuit: tour });
        if (country) {
            query.set("pays", country);
        }
        if (pageNumber > 1) {
            query.set("page", String(pageNumber));
        }
        return `/classement?${query}`;
    }

    const updatedOn = new Date(ranking.update).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    return (
        <>
            <div className="flex flex-col gap-6 md:gap-8">
                <div className="flex flex-col gap-2">
                    <p className="text-[11px] text-muted uppercase">Le baromètre du circuit</p>
                    <h1 className="font-display text-[28px] leading-[1.1] font-bold text-ink md:text-4xl">
                        Classement {ranking.name}
                    </h1>
                </div>

                <nav aria-label="Circuit">
                    <ul className="flex gap-2">
                        {TABS.map((tab) => (
                            <li key={tab.tour}>
                                <Link
                                    href={`/classement?circuit=${tab.tour}`}
                                    aria-current={tab.tour === tour ? "page" : undefined}
                                    className="flex min-h-11 w-19 items-center justify-center rounded-[22px] bg-white text-xs text-muted transition-colors hover:text-brand-deep aria-[current=page]:bg-brand-deep aria-[current=page]:text-white"
                                >
                                    {tab.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <Podium players={players.slice(0, 3)} />
            </div>
            <RaceToTheTop players={players.slice(0, 5)} tourName={ranking.name} />

            <div className="flex flex-col gap-6 md:gap-8">
                <p className="text-[13px] text-muted">Classement mondial · {updatedOn}</p>

                <div className="flex flex-col gap-3 md:flex-row">
                    <Form action="/classement" scroll={false} role="search" className="flex-1">
                        <input type="hidden" name="circuit" value={tour} />
                        <label htmlFor="player-search" className="sr-only">
                            Rechercher un joueur
                        </label>
                        <input
                            id="player-search"
                            type="search"
                            name="q"
                            defaultValue={query}
                            placeholder="Rechercher un joueur…"
                            autoComplete="off"
                            className="h-13 w-full rounded-full bg-white px-5 text-[15px] text-ink placeholder:text-muted"
                        />
                    </Form>

                    <Form action="/classement" scroll={false} className="flex">
                        <input type="hidden" name="circuit" value={tour} />
                        <CountrySelect key={`${tour}-${country}`} countries={countries} selectedCountry={country} />
                        <noscript>
                            <button type="submit">Filtrer</button>
                        </noscript>
                    </Form>
                </div>

                {query && (
                    <section aria-labelledby="search-title" className="rounded-2xl bg-white p-4 md:p-6">
                        <h2 id="search-title" className="sr-only">
                            Résultats de la recherche
                        </h2>
                        {searchResults.length > 0 || otherPlayers.length > 0 ? (
                            <div className="flex flex-col gap-6">
                                {searchResults.length > 0 && (
                                    <div>
                                        <h3 className="pb-3 text-[11px] text-muted uppercase">
                                            Dans le classement · {searchResults.length}
                                        </h3>
                                        <ol>
                                            {searchResults.map((rank) => (
                                                <li key={rank.athlete.id} className="flex items-center gap-3 border-t border-ink/10 py-3 md:gap-6">
                                                    <span className="w-6 font-display text-xs font-bold text-ink md:w-8 md:text-base">
                                                        {String(rank.current).padStart(2, "0")}
                                                    </span>
                                                    <span className="size-8 shrink-0 overflow-hidden rounded-full bg-brand-soft md:size-11 [&>img]:size-full [&>img]:object-cover">
                                                        <Portrait src={rank.athlete.headshot} size={44} />
                                                    </span>
                                                    <span className="min-w-0 flex-1 truncate font-display text-[13px] font-bold text-ink md:text-base">
                                                        {rank.athlete.displayName}
                                                    </span>
                                                    <Image
                                                        src={rank.athlete.flag}
                                                        alt={rank.athlete.flagAltText}
                                                        width={15}
                                                        height={9}
                                                        className="h-2.25 w-3.75 object-cover"
                                                    />
                                                </li>
                                            ))}
                                        </ol>
                                    </div>
                                )}
                                {otherPlayers.length > 0 && (
                                    <div>
                                        <h3 className="pb-3 text-[11px] text-muted uppercase">
                                            Autres joueurs · {otherPlayers.length}
                                        </h3>
                                        <ul>
                                            {otherPlayers.map((player) => (
                                                <li key={player.id} className="flex items-center gap-3 border-t border-ink/10 py-3 md:gap-6">
                                                    <span className="size-8 shrink-0 overflow-hidden rounded-full bg-brand-soft md:size-11 [&>img]:size-full [&>img]:object-cover">
                                                        <Portrait size={44} />
                                                    </span>
                                                    <span className="min-w-0 flex-1 truncate font-display text-[13px] font-bold text-ink md:text-base">
                                                        {player.displayName}
                                                    </span>
                                                    {player.flag && (
                                                        <Image
                                                            src={player.flag.href}
                                                            alt={player.flag.alt}
                                                            width={15}
                                                            height={9}
                                                            className="h-2.25 w-3.75 object-cover"
                                                        />
                                                    )}
                                                    <span className="shrink-0 text-[11px] text-muted">Hors top 150</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p className="text-center font-display font-bold text-ink">
                                Balle out ! Aucun joueur trouvé. Essayez un autre nom.
                            </p>
                        )}
                    </section>
                )}

                {filteredPlayers.length === 0 ? (
                    <p className="rounded-2xl bg-white p-6 text-center font-display font-bold text-ink">
                        Balle out ! Aucun joueur trouvé
                    </p>
                ) : (
                    <div className="rounded-2xl bg-white p-4 md:p-6">
                        <table className="w-full table-fixed border-collapse text-left">
                            <thead>
                                <tr className="text-[11px] text-muted uppercase">
                                    <th scope="col" className="w-5 pb-4 font-normal md:w-10">
                                        <abbr title="Rang" className="no-underline">RG</abbr>
                                    </th>
                                    <th scope="col" className="pb-4 pl-2 font-normal md:pl-6">Joueur</th>
                                    <th scope="col" className="w-16 pb-4 pl-2 font-normal md:w-31 md:pl-6">Points</th>
                                    <th scope="col" className="w-8.5 pb-4 pl-2 font-normal md:w-21 md:pl-6">
                                        <abbr title="Évolution" className="no-underline">±</abbr>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {pagePlayers.map((rank) => (
                                    <tr key={rank.athlete.id} className="border-t border-ink/10">
                                        <td className="py-3.5 font-display text-xs font-bold text-ink md:py-4 md:text-base">
                                            {String(rank.current).padStart(2, "0")}
                                        </td>
                                        <td className="py-3.5 pl-2 md:py-4 md:pl-6">
                                            <div className="flex items-center gap-2 md:gap-6">
                                                <span className="size-8 shrink-0 overflow-hidden rounded-full bg-brand-soft md:size-11 [&>img]:size-full [&>img]:object-cover">
                                                    <Portrait src={rank.athlete.headshot} size={44} />
                                                </span>
                                                <span className="flex min-w-0 flex-col gap-0.5">
                                                    <span className="truncate font-display text-[13px] font-bold text-ink md:text-base">
                                                        {rank.athlete.displayName}
                                                    </span>
                                                    <span className="flex items-center gap-1.5 text-[11px] text-muted">
                                                        <Image
                                                            src={rank.athlete.flag}
                                                            alt={rank.athlete.flagAltText}
                                                            width={15}
                                                            height={9}
                                                            className="h-2.25 w-3.75 object-cover"
                                                        />
                                                        <span aria-hidden="true">{rank.athlete.citizenshipCountry}</span>
                                                    </span>
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-3.5 pl-2 font-display text-xs font-bold text-ink md:py-4 md:pl-6 md:text-base">
                                            {rank.points.toLocaleString("fr-FR")}
                                        </td>
                                        <td className="py-3.5 pl-2 text-xs md:py-4 md:pl-6 md:text-[13px]">
                                            <RankChange places={trend(rank.trend)} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {filteredPlayers.length > 0 && (
                    <Pagination page={page} pageCount={pageCount} total={filteredPlayers.length} pageHref={pageHref} />
                )}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <WeeklyMoves players={players} tour={tour} />
                <Suspense fallback={<BirthdaysLoading />}>
                    <Birthdays players={players} tour={tour} />
                </Suspense>
            </div>
        </>
    );
}
