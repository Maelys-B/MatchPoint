import Image from "next/image";
import Link from "next/link";
import type { Tour } from "@/lib/espn";
import type { EspnRank } from "@/lib/types/espn";
import Portrait from "@/components/Portrait";
import { trend } from "../_lib/params";
import RankChange from "./RankChange";

export default function RankingTable({ players, tour }: { players: EspnRank[]; tour: Tour }) {
    return (
        <div className="rounded-2xl bg-white p-4 md:p-6">
            <table className="w-full table-fixed border-collapse text-left">
                <thead>
                    <tr className="text-[11px] text-muted uppercase">
                        <th scope="col" className="w-5 pb-4 font-normal md:w-10">
                            <abbr title="Rang" className="no-underline">RG</abbr>
                        </th>
                        <th scope="col" className="pb-4 pl-2 font-normal md:pl-6">Joueur</th>
                        <th scope="col" className="w-16 pb-4 pl-2 font-normal md:w-31 md:pl-6">Points</th>
                        <th scope="col" className="w-8.5 pb-4 pl-2 font-normal md:w-21 md:pl-6">
                            <abbr title="Évolution" className="no-underline">±</abbr>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {players.map((rank) => (
                        <tr key={rank.athlete.id} className="relative border-t border-ink/10 hover:bg-brand-soft/40">
                            <td className="py-3.5 font-display text-xs font-bold text-ink md:py-4 md:text-base">
                                {String(rank.current).padStart(2, "0")}
                            </td>
                            <td className="py-3.5 pl-2 md:py-4 md:pl-6">
                                <div className="flex items-center gap-2 md:gap-6">
                                    <span className="size-8 shrink-0 overflow-hidden rounded-full bg-brand-soft md:size-11 [&>img]:size-full [&>img]:object-cover">
                                        <Portrait src={rank.athlete.headshot} size={44} />
                                    </span>
                                    <span className="flex min-w-0 flex-col gap-0.5">
                                        <Link
                                            href={`/joueurs/${rank.athlete.id}?circuit=${tour}`}
                                            className="truncate font-display text-[13px] font-bold text-ink after:absolute after:inset-0 after:content-[''] hover:underline md:text-base"
                                        >
                                            {rank.athlete.displayName}
                                        </Link>
                                        <span className="flex items-center gap-1.5 text-[11px] text-muted">
                                            <Image
                                                src={rank.athlete.flag}
                                                alt={rank.athlete.flagAltText}
                                                width={15}
                                                height={9}
                                                className="h-2.25 w-3.75 object-cover"
                                            />
                                            <span aria-hidden="true">{rank.athlete.citizenshipCountry}</span>
                                        </span>
                                    </span>
                                </div>
                            </td>
                            <td className="py-3.5 pl-2 font-display text-xs font-bold text-ink md:py-4 md:pl-6 md:text-base">
                                {rank.points.toLocaleString("fr-FR")}
                            </td>
                            <td className="py-3.5 pl-2 text-xs md:py-4 md:pl-6 md:text-[13px]">
                                <RankChange places={trend(rank.trend)} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
