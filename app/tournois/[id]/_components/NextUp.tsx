import type { ReactNode } from "react";
import { isFinished, matchEnding, matchScore, matchSchedule, nextMatch, type DrawRound } from "../_lib/draw";

function Card({ kicker, title, children }: { kicker: string; title: string; children: ReactNode }) {
    return (
        <section aria-labelledby="next-title" className="flex flex-col gap-3 rounded-2xl bg-white p-6 md:gap-4 md:p-8">
            <p className="text-[11px] text-muted uppercase">{kicker}</p>
            <h2 id="next-title" className="font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[44px]">
                {title}
            </h2>
            <div className="flex flex-col gap-1 text-[13px] text-muted">{children}</div>
        </section>
    );
}

export default function NextUp({ rounds }: { rounds: DrawRound[] }) {
    const lastRound = rounds.at(-1);
    const last = lastRound && !lastRound.qualifying ? lastRound.slots : [];
    const final = last.length === 1 ? last[0] : null;

    if (final && isFinished(final)) {
        const winner = final.players.find((player) => player?.winner);
        const finalist = final.players.find((player) => player && !player.winner);
        if (winner) {
            return (
                <Card kicker="Palmarès" title={`${winner.fullName} s'impose.`}>
                    <p>
                        {[finalist && `En finale face à ${finalist.fullName}`, matchEnding(final) ?? matchScore(final)].filter(Boolean).join(" · ")}
                    </p>
                </Card>
            );
        }
    }

    const next = nextMatch(rounds);
    if (!next) {
        return null;
    }

    const [first, second] = next.match.players;
    return (
        <Card kicker="À suivre" title={next.round.upcoming}>
            <p>{[matchSchedule(next.match), next.match.court].filter(Boolean).join(" · ")}</p>
            {first && second && (
                <p>
                    {first.fullName} contre {second.fullName}
                </p>
            )}
        </Card>
    );
}
