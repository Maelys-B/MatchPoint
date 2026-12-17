import Link from "next/link";
import Portrait from "@/components/Portrait";
import { headshotUrl, type DrawMatch, type DrawPlayer, type Tour } from "@/lib/espn";
import { countryName } from "@/lib/data/countries";
import { setScores, type MatchStatus } from "../_lib/match";

type ScoreboardProps = {
    match: DrawMatch;
    status: MatchStatus;
    tour: Tour;
};

const STATUS_TITLES: Record<MatchStatus, string> = {
    live: "En direct",
    finished: "Score final",
    upcoming: "À venir",
};

function Silhouette() {
    return (
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[85%] w-full text-brand-deep">
            <path
                fill="currentColor"
                d="M50 14c-10 0-17 8-17 19 0 8 4 15 9 18v6c-14 3-28 11-32 25-1 5-2 11-2 18h84c0-7-1-13-2-18-4-14-18-22-32-25v-6c5-3 9-10 9-18 0-11-7-19-17-19z"
            />
        </svg>
    );
}

function Ball({ visible }: { visible: boolean }) {
    return <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${visible ? "bg-ball" : ""}`} />;
}

function playerHref(player: DrawPlayer, tour: Tour) {
    return `/joueurs/${player.id}?circuit=${tour}`;
}

function PlayerName({ player, tour, className }: { player: DrawPlayer | null; tour: Tour; className: string }) {
    if (!player) {
        return <span className={className}>À déterminer</span>;
    }
    return (
        <Link href={playerHref(player, tour)} className={`${className} hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ball`}>
            {player.fullName}
        </Link>
    );
}

function Player({ player, tour }: { player: DrawPlayer | null; tour: Tour }) {
    return (
        <div className="flex flex-col items-center gap-3 text-center">
            <span className="relative aspect-square w-full max-w-60 overflow-hidden rounded-2xl bg-brand [&>img]:size-full [&>img]:object-cover [&>img]:object-bottom">
                {player ? <Portrait src={headshotUrl(player.id)} size={240} fallback={<Silhouette />} /> : <Silhouette />}
            </span>
            <PlayerName player={player} tour={tour} className="font-display text-2xl font-bold text-white lg:text-[28px]" />
            {player?.country && <p className="text-[11px] text-white/80 uppercase">{countryName(player.country)}</p>}
        </div>
    );
}

export default function Scoreboard({ match, status, tour }: ScoreboardProps) {
    const sets = setScores(match);
    const [first, second] = match.players;
    const live = status === "live";
    const points = live && first?.points && second?.points ? [first.points, second.points] : null;

    return (
        <section aria-labelledby="score-title" className="rounded-2xl bg-brand-deep text-white">
            <h2 id="score-title" className="sr-only">
                Score du match
            </h2>

            <div className="hidden grid-cols-[1fr_1.4fr_1fr] items-center gap-8 p-8 md:grid lg:gap-16">
                <Player player={first} tour={tour} />
                <div className="flex flex-col items-center gap-4 text-center">
                    <p className="text-xs uppercase">{STATUS_TITLES[status]}</p>
                    {sets.length === 0 ? (
                        <p className="font-display text-5xl font-bold">– · –</p>
                    ) : (
                        <ol className="flex w-full flex-col gap-2">
                            {sets.map((set, index) => (
                                <li key={index} className={`flex flex-col items-center gap-1 rounded-lg px-4 py-2 ${set.current ? "bg-white/10 text-ball" : ""}`}>
                                    <span className="text-[10px] uppercase">
                                        Set {index + 1}
                                        {set.current && " · En cours"}
                                    </span>
                                    <span className="font-display text-5xl font-bold">
                                        {set.first} – {set.second}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    )}
                    {points && (
                        <div className="flex flex-col items-center gap-1 text-ball">
                            <p className="flex items-center gap-3 font-display text-3xl font-bold">
                                <Ball visible={first?.serving === true} />
                                <span className="sr-only">Points du jeu : </span>
                                {points[0]} – {points[1]}
                                <Ball visible={second?.serving === true} />
                            </p>
                            <p className="text-[10px] text-white uppercase">Points du jeu</p>
                        </div>
                    )}
                </div>
                <Player player={second} tour={tour} />
            </div>

            <table className="w-full md:hidden">
                <caption className="sr-only">{STATUS_TITLES[status]}</caption>
                <thead>
                    <tr className="text-[11px] text-white/80">
                        <th scope="col" className="sr-only">
                            Joueur
                        </th>
                        {sets.map((set, index) => (
                            <th key={index} scope="col" className={`w-10 pt-4 font-normal ${set.current ? "text-ball" : ""}`}>
                                S{index + 1}
                            </th>
                        ))}
                        {points && (
                            <th scope="col" className="w-12 pt-4 font-normal">
                                <abbr title="Points du jeu" className="no-underline">PTS</abbr>
                            </th>
                        )}
                        <th aria-hidden="true" className="w-4" />
                    </tr>
                </thead>
                <tbody>
                    {match.players.map((player, row) => (
                        <tr key={player?.id ?? row}>
                            <th scope="row" className="py-3 pl-4 text-left font-normal">
                                <span className="flex items-center gap-3">
                                    <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-brand [&>img]:size-full [&>img]:object-cover">
                                        {player ? <Portrait src={headshotUrl(player.id)} size={36} fallback={<Silhouette />} /> : <Silhouette />}
                                    </span>
                                    <span className="flex min-w-0 flex-col">
                                        <PlayerName player={player} tour={tour} className={`text-sm ${player?.winner ? "font-bold" : ""}`} />
                                        {player?.country && <span className="text-[10px] text-white/80 uppercase">{countryName(player.country)}</span>}
                                    </span>
                                </span>
                            </th>
                            {sets.map((set, index) => (
                                <td key={index} className="relative text-center">
                                    {index === 0 && live && player?.serving && (
                                        <span aria-hidden="true" className="absolute top-1/2 -left-2 size-2 -translate-y-1/2 rounded-full bg-ball" />
                                    )}
                                    <span className={`inline-flex h-10 w-7 items-center justify-center rounded font-display text-xl font-bold ${set.current ? "bg-white/10 text-ball" : ""}`}>
                                        {row === 0 ? set.first : set.second}
                                    </span>
                                </td>
                            ))}
                            {points && <td className="text-center font-display text-xl font-bold text-ball">{points[row]}</td>}
                            <td />
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}
