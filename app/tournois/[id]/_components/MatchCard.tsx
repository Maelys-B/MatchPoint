import Link from "next/link";
import type { DrawMatch } from "@/lib/espn";
import { isFinished, isTbd, matchEnding, matchSchedule } from "../_lib/draw";

export default function MatchCard({ match, href }: { match: DrawMatch; href: string }) {
    const live = match.state === "in";
    const status = live ? "En direct" : isFinished(match) ? (matchEnding(match) ?? "Terminé") : matchSchedule(match);
    const className = `flex w-full flex-col gap-4 rounded-2xl p-5 md:px-6 ${live ? "bg-brand-deep text-white" : "bg-white text-ink"}`;

    const content = (
        <>
            <p className={`text-[10px] uppercase ${live ? "text-ball" : "text-muted"}`}>{status}</p>
            <ul className="flex flex-col gap-3">
                {match.players.map((player, index) => (
                    <li key={player?.id ?? index} className="flex items-center justify-between gap-4">
                        <span className="flex min-w-0 items-center gap-2 font-display text-sm font-bold">
                            {live && player?.serving && (
                                <>
                                    <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-ball" />
                                    <span className="sr-only">Au service : </span>
                                </>
                            )}
                            <span className="truncate">{player?.name ?? "À déterminer"}</span>
                            {player?.winner && <span className="sr-only"> (vainqueur)</span>}
                        </span>
                        {player && player.sets.length > 0 ? (
                            <span className={`flex shrink-0 items-center gap-3 font-display text-lg font-bold tabular-nums ${live ? "text-white" : "text-brand-deep"}`}>
                                {player.sets.map((games, set) => (
                                    <span key={set}>{games}</span>
                                ))}
                                {live && player.points && (
                                    <span className="min-w-8 rounded bg-white/10 px-1.5 text-center text-ball">
                                        <span className="sr-only">Points du jeu : </span>
                                        {player.points}
                                    </span>
                                )}
                            </span>
                        ) : (
                            <span className={`font-display font-bold ${live ? "text-white" : "text-brand-deep"}`}>
                                <span aria-hidden="true">–</span>
                                <span className="sr-only">Pas de score</span>
                            </span>
                        )}
                    </li>
                ))}
            </ul>
        </>
    );

    if (isTbd(match) && !live) {
        return <div className={className}>{content}</div>;
    }

    return (
        <Link
            href={href}
            className={`${className} transition-shadow hover:ring-2 hover:ring-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand`}
        >
            {content}
        </Link>
    );
}
