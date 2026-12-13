import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Tour } from "@/lib/espn";
import type { EspnRank } from "@/lib/types/espn";
import Portrait from "@/components/Portrait";

export default function PlayerHighlight({ rank, tour, children }: { rank: EspnRank; tour: Tour; children: ReactNode }) {
    return (
        <li className="flex items-center gap-4">
            <span className="size-12 shrink-0 overflow-hidden rounded-full bg-brand-soft md:size-14 [&>img]:size-full [&>img]:object-cover">
                <Portrait src={rank.athlete.headshot} size={56} />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-display text-base leading-tight font-bold text-ink md:text-[17px]">{rank.athlete.displayName}</span>
                <span className="text-xs text-ink md:text-[13px]">{children}</span>
                <span className="flex items-center gap-1.5 text-[11px] text-muted md:text-xs">
                    <Image
                        src={rank.athlete.flag}
                        alt={rank.athlete.flagAltText}
                        width={15}
                        height={9}
                        className="h-2.25 w-3.75 object-cover"
                    />
                    <span>
                        <span aria-hidden="true">{rank.athlete.citizenshipCountry}</span> · n° {rank.current} {tour.toUpperCase()}
                    </span>
                </span>
                <Link
                    href={`/joueurs/${rank.athlete.id}?circuit=${tour}`}
                    className="relative mt-0.5 w-fit font-display after:absolute after:-inset-x-1 after:-inset-y-1 after:content-[''] text-xs font-semibold text-brand-deep underline underline-offset-2 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Voir sa fiche<span className="sr-only"> de {rank.athlete.displayName}</span>
                </Link>
            </span>
        </li>
    );
}
