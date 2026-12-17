import { searchPlayers } from "@/lib/espn";
import PlayerResult from "@/components/PlayerResult";

export default async function PlayerSearchResults({ query }: { query: string }) {
    const response = await searchPlayers(query).catch(() => ({ items: [] }));
    const players = response.items.filter((player) => player.league === "atp" || player.league === "wta");

    return (
        <section aria-labelledby="search-title" className="rounded-2xl bg-white p-4 md:p-6">
            <h2 id="search-title" className="pb-3 text-[11px] text-muted uppercase">
                Résultats pour « {query} » · {players.length}
            </h2>
            {players.length > 0 ? (
                <ul>
                    {players.map((player) => (
                        <PlayerResult
                            key={player.id}
                            id={player.id}
                            name={player.displayName}
                            tour={player.league === "wta" ? "wta" : "atp"}
                            flag={player.flag}
                        >
                            {player.league.toUpperCase()}
                        </PlayerResult>
                    ))}
                </ul>
            ) : (
                <p className="text-center font-display font-bold text-ink">
                    Balle out ! Aucun joueur trouvé. Essayez un autre nom.
                </p>
            )}
        </section>
    );
}
