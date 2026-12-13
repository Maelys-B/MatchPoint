import type { Tour } from "@/lib/espn";
import type { EspnRank } from "@/lib/types/espn";
import { trend } from "../_lib/params";
import PlayerHighlight from "./PlayerHighlight";
import RankChange from "./RankChange";

export default function WeeklyMoves({ players, tour }: { players: EspnRank[]; tour: Tour }) {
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
