import Link from "next/link";
import Portrait from "@/components/Portrait";
import type { Tour } from "@/lib/espn";
import type { H2hPlayer } from "../_lib/players";
import { formatNumber } from "../_lib/format";

type PlayerColumnProps = {
    player: H2hPlayer | null;
    pending?: boolean;
    tour: Tour;
    changeHref: string;
    className?: string;
};

function Silhouette() {
    return (
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[90%] w-full text-brand-soft/80">
            <path
                fill="currentColor"
                d="M50 14c-10 0-17 8-17 19 0 8 4 15 9 18v6c-14 3-28 11-32 25-1 5-2 11-2 18h84c0-7-1-13-2-18-4-14-18-22-32-25v-6c5-3 9-10 9-18 0-11-7-19-17-19z"
            />
        </svg>
    );
}

export default function PlayerColumn({ player, pending = false, tour, changeHref, className = "" }: PlayerColumnProps) {
    const ranking = [player?.rank && `Rang ${player.rank}`, player?.points && `${formatNumber(player.points)} pts`].filter(Boolean);
    const body = [player?.age && `${player.age} ans`, player?.height && `${player.height} cm`].filter(Boolean);

    return (
        <div className={`flex flex-col items-center gap-4 text-center ${className}`}>
            <span className="relative aspect-square w-48 overflow-hidden md:w-full md:max-w-60 [&>img]:size-full [&>img]:object-contain [&>img]:object-bottom">
                {player ? <Portrait src={player.headshot} size={240} fallback={<Silhouette />} /> : <Silhouette />}
            </span>
            <h2 className="font-display text-[28px] leading-tight font-bold text-white md:text-[32px]">
                {player ? (
                    <Link href={`/joueurs/${player.id}?circuit=${tour}`} className="underline-offset-4 transition-colors hover:text-ball hover:underline">
                        {player.name}
                    </Link>
                ) : pending ? (
                    "À choisir"
                ) : (
                    "Joueur introuvable"
                )}
            </h2>
            <div className="flex w-full max-w-60 flex-col gap-3">
                <Link
                    href={changeHref}
                    scroll={false}
                    className="flex min-h-13 items-center rounded-full border border-white px-4 font-display text-lg font-bold text-white transition-colors hover:bg-white hover:text-brand-deep"
                >
                    {pending ? "Choisir un joueur" : "Changer de joueur"}
                </Link>
            </div>
            {player && (
                <p className="text-[13px] text-white/80">
                    {ranking.length > 0 ? ranking.join(" · ") : `Hors top 150 · ${tour.toUpperCase()}`}
                    {body.length > 0 && (
                        <>
                            <br />
                            {body.join(" · ")}
                        </>
                    )}
                </p>
            )}
        </div>
    );
}
