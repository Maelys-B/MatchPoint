import type { EspnRank } from "@/lib/types/espn";
import Portrait from "@/components/Portrait";

export default function Podium({ players }: { players: EspnRank[] }) {
    return (
        <section aria-labelledby="podium-title">
            <h2 id="podium-title" className="sr-only">Podium</h2>
            <ol className="flex flex-col gap-2 md:flex-row md:gap-6">
                {players.map((rank, index) => (
                    <li
                        key={rank.athlete.id}
                        className={`flex items-center gap-3.5 rounded-2xl p-2 font-display font-bold leading-[1.1] md:flex-1 md:flex-col md:items-start md:gap-3 md:p-6 ${
                            index === 0 ? "bg-brand-deep text-white" : "bg-white text-ink"
                        }`}
                    >
                        <span
                            className={`w-8 shrink-0 self-start text-2xl md:w-auto md:text-5xl ${
                                index === 0 ? "text-ball" : "text-brand-deep"
                            }`}
                        >
                            {String(rank.current).padStart(2, "0")}
                        </span>
                        <span className="size-14 shrink-0 md:h-45 md:w-full [&>img]:size-full [&>img]:object-contain">
                            <Portrait src={rank.athlete.headshot} size={180} />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-1 md:w-full md:gap-3">
                            <span className="text-[15px] md:text-[27px]">
                                <span className="md:hidden">{rank.athlete.shortname}</span>
                                <span className="hidden md:inline">{rank.athlete.displayName}</span>
                            </span>
                            <span className="text-xs md:text-sm">
                                {rank.points.toLocaleString("fr-FR")}
                                <span className="hidden md:inline"> POINTS</span>
                            </span>
                        </span>
                    </li>
                ))}
            </ol>
        </section>
    );
}
