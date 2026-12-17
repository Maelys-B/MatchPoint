import { Suspense } from "react";
import { getRankings, searchPlayers } from "@/lib/espn";
import Loading from "@/components/Loading";
import { toTour, toQuery } from "@/lib/params";
import { PLAYERS_PER_PAGE, toCountry, toPage } from "./_lib/params";
import TourTabs from "./_components/TourTabs";
import Podium from "./_components/Podium";
import RaceToTheTop from "./_components/RaceToTheTop";
import RankingFilters from "./_components/RankingFilters";
import SearchResults from "./_components/SearchResults";
import RankingTable from "./_components/RankingTable";
import Pagination from "./_components/Pagination";
import WeeklyMoves from "./_components/WeeklyMoves";
import Birthdays, { BirthdaysLoading } from "./_components/Birthdays";

type SearchParams = PageProps<"/classement">["searchParams"];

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

                <TourTabs tour={tour} />

                <Podium players={players.slice(0, 3)} tour={tour} />
            </div>
            <RaceToTheTop players={players.slice(0, 5)} tourName={ranking.name} tour={tour} />

            <div className="flex flex-col gap-6 md:gap-8">
                <p className="text-[13px] text-muted">Classement mondial · {updatedOn}</p>

                <RankingFilters tour={tour} query={query} country={country} countries={countries} />

                {query && <SearchResults rankedPlayers={searchResults} otherPlayers={otherPlayers} tour={tour} />}

                {filteredPlayers.length === 0 ? (
                    <p className="rounded-2xl bg-white p-6 text-center font-display font-bold text-ink">
                        Balle out ! Aucun joueur trouvé
                    </p>
                ) : (
                    <RankingTable players={pagePlayers} tour={tour} />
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
