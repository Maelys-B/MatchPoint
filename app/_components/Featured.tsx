import Link from "next/link";
import { connection } from "next/server";
import { getCalendar, getRankings, getScoreboard } from "@/lib/espn";
import type { EspnCompetitor } from "@/lib/types/espn";
import Portrait from "@/components/Portrait";
import { h2hHref } from "@/app/h2h/_lib/params";
import { drawHref, matchHref } from "@/app/tournois/[id]/_lib/href";
import { TOURS, findFeaturedTournament, findLiveMatch, type FeaturedTournament, type LiveMatch } from "../_lib/home";

const STATE_LABELS = {
    in: "En cours",
    pre: "À venir",
};

export default async function Featured() {
    await connection();
    const scoreboards = await Promise.all(
        TOURS.map(async (tour) => ({ tour, scoreboard: await getScoreboard(tour).catch(() => null) })),
    );
    const live = findLiveMatch(scoreboards);
    const featured = live ? undefined : await getFeaturedTournament();

    return (
        <section aria-labelledby="featured-title" className="flex flex-col gap-6">
            <h2 id="featured-title" className="font-display text-2xl font-bold text-ink md:text-[32px]">
                À l&apos;affiche
            </h2>
            {live ? (
                <LiveCard live={live} />
            ) : featured ? (
                <TournamentCard featured={featured} />
            ) : (
                <p className="rounded-3xl bg-white p-6 text-sm text-muted">Aucun tournoi à l&apos;affiche pour le moment.</p>
            )}
        </section>
    );
}

async function getFeaturedTournament() {
    const now = Date.now();
    const year = new Date(now).getFullYear();
    const calendars = await Promise.all(
        TOURS.flatMap((tour) => [year, year + 1].map((season) => getCalendar(tour, season).catch(() => []))),
    );
    return findFeaturedTournament(calendars.flat(), now);
}

function lastName(competitor: EspnCompetitor) {
    return competitor.athlete.shortName.replace(/^\S+\.\s/, "");
}

async function LiveCard({ live }: { live: LiveMatch }) {
    const rankings = await getRankings(live.tour).catch(() => null);
    const ranks = rankings?.rankings[0].ranks ?? [];
    const [first, second] = live.match.competitors.toSorted((a, b) => a.order - b.order);
    const headshot = (competitor: EspnCompetitor) => ranks.find((rank) => rank.athlete.id === competitor.id)?.athlete.headshot;
    const sets = (first.linescores ?? []).map((set, index) => `${set.value}–${second.linescores?.[index]?.value ?? 0}`);

    return (
        <article className="flex flex-col gap-4 rounded-3xl bg-brand-deep p-5 text-white md:p-8">
            <div className="flex flex-col gap-2">
                <p className="w-fit rounded-full bg-ball px-2.5 py-1 text-[10px] font-bold text-ink uppercase">En direct</p>
                <p className="font-display text-sm font-bold md:text-base">
                    {live.eventName} · {live.match.round.displayName}
                </p>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-4">
                {[first, second].map((competitor, index) => (
                    <div key={competitor.id} className={`flex flex-col items-center gap-2 ${index === 1 ? "col-start-3" : ""}`}>
                        <span className="w-full max-w-32 md:max-w-44 lg:max-w-48 [&>img]:h-auto [&>img]:w-full">
                            <Portrait src={headshot(competitor)} size={192} />
                        </span>
                        <Link
                            href={`/joueurs/${competitor.id}?circuit=${live.tour}`}
                            className="text-center font-display text-sm font-bold hover:underline md:text-lg"
                        >
                            {competitor.athlete.displayName}
                        </Link>
                    </div>
                ))}
                <span aria-hidden="true" className="col-start-2 row-start-1 self-center font-display text-2xl font-bold text-ball md:text-4xl lg:text-5xl">
                    VS
                </span>
            </div>
            <p className="flex flex-wrap items-baseline justify-center gap-x-3 text-center font-display text-xl font-bold tabular-nums md:text-[32px]">
                <span className="sr-only">Score : </span>
                <span>{lastName(first)}</span>
                <span>{sets.length > 0 ? sets.join(" ") : "0–0"}</span>
                <span>{lastName(second)}</span>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
                <Link
                    href={h2hHref({ tour: live.tour, first: first.id, second: second.id })}
                    className="flex min-h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold hover:bg-white hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    Voir le face-à-face
                </Link>
                <Link
                    href={matchHref(live.eventId, live.tour, live.match.id)}
                    className="flex min-h-11 items-center gap-1 text-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    Voir le match <span aria-hidden="true">↗</span>
                </Link>
            </div>
        </article>
    );
}

function TournamentCard({ featured }: { featured: FeaturedTournament }) {
    const { tournament, state } = featured;
    const dates = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "America/New_York" }).formatRange(
        new Date(tournament.start),
        new Date(tournament.end),
    );

    return (
        <article className="flex flex-col gap-3 rounded-3xl bg-brand-deep p-5 text-white md:p-8">
            <p className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${state === "in" ? "bg-ball text-ink" : "bg-white/15"}`}>
                {STATE_LABELS[state]} · {tournament.tour.toUpperCase()}
            </p>
            <h3 className="font-display text-2xl leading-tight font-bold md:text-[32px]">{tournament.name}</h3>
            <p className="text-sm text-white/80">
                {dates}
                {tournament.city ? ` · ${tournament.city}` : ""}
            </p>
            <Link
                href={drawHref(tournament.id, tournament.tour)}
                className="mt-2 flex min-h-11 w-fit items-center gap-1 rounded-full bg-brand px-5 text-sm font-semibold hover:bg-white hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
                Voir le tournoi <span aria-hidden="true">↗</span>
            </Link>
        </article>
    );
}
