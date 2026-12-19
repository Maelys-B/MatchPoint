import Link from "next/link";
import type { Tour } from "@/lib/espn";
import type { EspnRank } from "@/lib/types/espn";
import CourtLines from "@/components/CourtLines";
import Portrait from "@/components/Portrait";
import { formatPoints } from "../_lib/home";

export default function PlayerOfTheDay({ rank, tour }: { rank: EspnRank; tour: Tour }) {
    const { athlete } = rank;

    return (
        <article className="relative flex min-h-80 flex-col justify-between overflow-hidden rounded-3xl bg-brand-deep p-5 text-white md:min-h-96 md:p-6">
            <CourtLines className="absolute inset-x-6 top-14 bottom-24 mask-[linear-gradient(to_bottom,black_60%,transparent_100%)] text-white/30" />
            <p className="relative text-[11px] uppercase">Joueur du jour · {tour.toUpperCase()}</p>
            <div className="relative -mx-5 -mt-4 -mb-12 mask-[linear-gradient(to_bottom,black_75%,transparent_100%)] md:-mx-6 md:-mt-6 md:-mb-14 [&>img]:mx-auto [&>img]:h-auto [&>img]:w-full [&>img]:max-w-md [&>img]:object-contain">
                <Portrait src={athlete.headshot} size={448} eager />
            </div>
            <div className="relative flex flex-col gap-1 [text-shadow:0_1px_12px_rgb(0_0_0/0.5)]">
                <h2 className="font-display text-2xl leading-tight font-bold md:text-3xl">
                    <Link
                        href={`/joueurs/${athlete.id}?circuit=${tour}`}
                        className="after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        {athlete.displayName}
                    </Link>
                </h2>
                <p className="text-[11px] uppercase">
                    N° {rank.current} mondial · {formatPoints(rank.points)} points · {athlete.flagAltText}
                </p>
            </div>
        </article>
    );
}
