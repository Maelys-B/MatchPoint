import Image from "next/image";
import Link from "next/link";
import type { Tour } from "@/lib/espn";
import type { EspnRank, EspnSearchPlayer } from "@/lib/types/espn";
import Portrait from "@/components/Portrait";
import PlayerResult from "@/components/PlayerResult";

export default function SearchResults({
    rankedPlayers,
    otherPlayers,
    tour,
}: {
    rankedPlayers: EspnRank[];
    otherPlayers: EspnSearchPlayer[];
    tour: Tour;
}) {
    return (
        <section aria-labelledby="search-title" className="rounded-2xl bg-white p-4 md:p-6">
            <h2 id="search-title" className="sr-only">
                Résultats de la recherche
            </h2>
            {rankedPlayers.length > 0 || otherPlayers.length > 0 ? (
                <div className="flex flex-col gap-6">
                    {rankedPlayers.length > 0 && (
                        <div>
                            <h3 className="pb-3 text-[11px] text-muted uppercase">
                                Dans le classement · {rankedPlayers.length}
                            </h3>
                            <ol>
                                {rankedPlayers.map((rank) => (
                                    <li key={rank.athlete.id} className="relative flex items-center gap-3 border-t border-ink/10 py-3 md:gap-6">
                                        <span className="w-6 font-display text-xs font-bold text-ink md:w-8 md:text-base">
                                            {String(rank.current).padStart(2, "0")}
                                        </span>
                                        <span className="size-8 shrink-0 overflow-hidden rounded-full bg-brand-soft md:size-11 [&>img]:size-full [&>img]:object-cover">
                                            <Portrait src={rank.athlete.headshot} size={44} />
                                        </span>
                                        <Link
                                            href={`/joueurs/${rank.athlete.id}?circuit=${tour}`}
                                            className="min-w-0 flex-1 truncate font-display text-[13px] font-bold text-ink after:absolute after:inset-0 after:content-[''] hover:underline md:text-base"
                                        >
                                            {rank.athlete.displayName}
                                        </Link>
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
                                    <PlayerResult key={player.id} id={player.id} name={player.displayName} tour={tour} flag={player.flag}>
                                        Hors top 150
                                    </PlayerResult>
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
    );
}
