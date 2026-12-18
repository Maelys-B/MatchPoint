import type { AcesHeadToHeadResponse } from "@/lib/types/acesapi";
import { SURFACE_LABELS, type Surface } from "@/lib/data/tournaments";
import type { H2hPlayer } from "../_lib/players";
import { percent } from "../_lib/format";

type H2hRecordProps = {
    h2h: AcesHeadToHeadResponse;
    first: H2hPlayer;
    second: H2hPlayer;
};

const SURFACES: Surface[] = ["hard", "clay", "grass"];

const SURFACE_BARS: Record<Surface, string> = {
    hard: "bg-hard",
    clay: "bg-clay",
    grass: "bg-grass",
};

function Bar({ wins, max, surface, side }: { wins: number; max: number; surface: Surface; side: "left" | "right" }) {
    return (
        <span aria-hidden="true" className={`flex h-1.5 flex-1 overflow-hidden rounded-full bg-white/15 ${side === "left" ? "justify-end" : ""}`}>
            <span className={`h-full rounded-full ${SURFACE_BARS[surface]}`} style={{ width: `${max > 0 ? (wins / max) * 100 : 0}%` }} />
        </span>
    );
}

export function H2hScore({ h2h, first, second }: H2hRecordProps) {
    const firstWins = h2h.summary.wins[first.id] ?? 0;
    const secondWins = h2h.summary.wins[second.id] ?? 0;
    const total = firstWins + secondWins;
    const sides = [
        { player: first, wins: firstWins },
        { player: second, wins: secondWins },
    ];

    return (
        <section aria-labelledby="record-title" className="flex flex-col items-center gap-4 rounded-2xl bg-white/5 p-6 text-center md:bg-transparent md:p-0">
            <h2 id="record-title" className="text-[11px] text-white/80 uppercase">
                <span className="hidden md:inline">01 / </span>Bilan des confrontations
            </h2>
            <p className="font-display text-5xl font-bold text-ball md:hidden">
                {firstWins} – {secondWins}
            </p>
            <p className="text-[13px] text-white/80 md:hidden">
                {first.lastName} {percent(firstWins, total)} % · {second.lastName} {percent(secondWins, total)} %
            </p>
            <dl className="hidden w-full grid-cols-2 md:grid">
                {sides.map(({ player, wins }) => (
                    <div key={player.id} className="flex flex-col-reverse items-center gap-1">
                        <dt className="text-[13px] text-white">
                            {percent(wins, total)} % de victoires
                            <span className="block text-[10px] text-white/70 uppercase">{player.lastName}</span>
                        </dt>
                        <dd className="font-display text-7xl font-bold text-ball lg:text-8xl">{wins}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

export function H2hSurfaces({ h2h, first, second }: H2hRecordProps) {
    const rows = SURFACES.map((surface) => {
        const wins = h2h.summary.by_surface[surface] ?? {};
        return { surface, first: wins[first.id] ?? 0, second: wins[second.id] ?? 0 };
    });
    const max = Math.max(1, ...rows.flatMap((row) => [row.first, row.second]));

    return (
        <section aria-labelledby="surfaces-title" className="flex flex-col gap-5 rounded-2xl bg-white/10 p-6 md:p-8">
            <div className="flex flex-col items-center gap-2 text-center">
                <p className="text-[11px] text-white/80 uppercase">02 / Face-à-face par surface</p>
                <h2 id="surfaces-title" className="font-display text-2xl font-bold text-white md:text-[28px]">
                    À chacun son terrain.
                </h2>
            </div>
            <table className="w-full text-white">
                <caption className="sr-only">Victoires de chaque joueur par surface</caption>
                <thead>
                    <tr className="text-[12px]">
                        <th scope="col" className="pb-3 text-left font-normal">
                            {first.name}
                        </th>
                        <th scope="col" className="pb-3 font-normal">
                            <span className="sr-only">Surface</span>
                        </th>
                        <th scope="col" className="pb-3 text-right font-normal">
                            {second.name}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.surface}>
                            <td className="py-2.5">
                                <span className="flex items-center gap-3">
                                    <span className="w-5 font-display text-xl font-bold">{row.first}</span>
                                    <Bar wins={row.first} max={max} surface={row.surface} side="left" />
                                </span>
                            </td>
                            <th scope="row" className="w-24 px-2 py-2.5 text-center text-[12px] font-normal md:w-28">
                                {SURFACE_LABELS[row.surface]}
                            </th>
                            <td className="py-2.5">
                                <span className="flex items-center gap-3">
                                    <Bar wins={row.second} max={max} surface={row.surface} side="right" />
                                    <span className="w-5 text-right font-display text-xl font-bold">{row.second}</span>
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}
