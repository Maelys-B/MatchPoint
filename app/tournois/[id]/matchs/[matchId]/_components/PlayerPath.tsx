import Link from "next/link";
import type { DrawMatch, DrawPlayer, Tour } from "@/lib/espn";
import { matchEnding, type DrawRound } from "../../../_lib/draw";
import { matchHref } from "../../../_lib/href";
import { playerPath, roundName, scoreFor, type MatchStatus, type PathStep } from "../_lib/match";

type PlayerPathProps = {
    id: string;
    tour: Tour;
    rounds: DrawRound[];
    match: DrawMatch;
    status: MatchStatus;
};

const CURRENT_STATUS: Record<MatchStatus, string> = {
    live: "En cours",
    finished: "Terminé",
    upcoming: "À venir",
};

function stepResult(step: PathStep, player: DrawPlayer) {
    const opponent = step.opponent?.name ?? "un qualifié";
    const score = [scoreFor(step.match, player.id), matchEnding(step.match)].filter(Boolean).join(" · ");
    const verb = step.won ? "bat" : "battu par";
    return score ? `${verb} ${opponent} · ${score}` : `${verb} ${opponent}`;
}

function Path({ id, tour, rounds, match, status, player }: PlayerPathProps & { player: DrawPlayer }) {
    const steps = playerPath(rounds, player.id, match);
    const current = steps.at(-1);
    const previous = steps.slice(0, -1);

    return (
        <article className="flex flex-col gap-5 rounded-2xl bg-white p-6">
            <h3 className="font-display text-2xl font-bold text-brand-deep">{player.fullName}</h3>
            {previous.length > 0 && (
                <ol className="flex flex-col gap-5">
                    {previous.map((step) => (
                        <li key={step.match.id} className="flex flex-col gap-1">
                            <p className="text-[10px] text-muted uppercase">{roundName(step.round)}</p>
                            <Link href={matchHref(id, tour, step.match.id)} className="w-fit text-[15px] text-ink hover:text-brand-deep hover:underline">
                                {stepResult(step, player)}
                            </Link>
                        </li>
                    ))}
                </ol>
            )}
            {current && (
                <div className="flex flex-col gap-1 rounded-lg bg-brand-soft p-3">
                    <p className="text-[10px] text-muted uppercase">{roundName(current.round)} · Ce match</p>
                    <p className="text-[15px] font-semibold text-ink">contre {current.opponent?.fullName ?? "un adversaire à déterminer"}</p>
                    <p className="font-display text-[13px] font-semibold text-brand-deep">
                        {[scoreFor(match, player.id), matchEnding(match), CURRENT_STATUS[status]].filter(Boolean).join(" · ")}
                    </p>
                </div>
            )}
        </article>
    );
}

export default function PlayerPath(props: PlayerPathProps) {
    const players = props.match.players.filter((player): player is DrawPlayer => player !== null);
    if (players.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby="path-title" className="flex flex-col gap-6 md:gap-8">
            <h2 id="path-title" className="font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[40px]">
                Le parcours dans le tournoi
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
                {players.map((player) => (
                    <Path key={player.id} {...props} player={player} />
                ))}
            </div>
        </section>
    );
}
