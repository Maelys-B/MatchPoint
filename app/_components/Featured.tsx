import Link from "next/link";
import { getRankings, getScoreboard } from "@/lib/espn";
import type { EspnCompetitor, EspnScoreboardEvent } from "@/lib/types/espn";
import Portrait from "@/components/Portrait";
import { h2hHref } from "@/app/h2h/_lib/params";
import { TOURS, findLiveMatch, type LiveMatch } from "../_lib/home";

const STATE_LABELS = {
    pre: "À venir",
    in: "En cours",
    post: "Terminé",
};

export default async function Featured() {
    const scoreboards = await Promise.all(
        TOURS.map(async (tour) => ({ tour, scoreboard: await getScoreboard(tour).catch(() => null) })),
    );
    const live = findLiveMatch(scoreboards);
    const events = scoreboards.flatMap(({ tour, scoreboard }) => (scoreboard?.events ?? []).map((event) => ({ tour, event })));
    const order = { in: 0, pre: 1, post: 2 };
    const featuredEvent = events.toSorted((a, b) => order[a.event.status?.type.state ?? "pre"] - order[b.event.status?.type.state ?? "pre"])[0];

    return (
        <section aria-labelledby="featured-title" className="flex flex-col gap-6">
            <h2 id="featured-title" className="font-display text-2xl font-bold text-ink md:text-[32px]">
                À l&apos;affiche
            </h2>
            {live ? (
                <LiveCard live={live} />
            ) : featuredEvent ? (
                <EventCard event={featuredEvent.event} tour={featuredEvent.tour} />
            ) : (
                <p className="rounded-3xl bg-white p-6 text-sm text-muted">Aucun tournoi en cours pour le moment.</p>
            )}
        </section>
    );
}

async function LiveCard({ live }: { live: LiveMatch }) {
    const rankings = await getRankings(live.tour).catch(() => null);
    const ranks = rankings?.rankings[0].ranks ?? [];
    const [first, second] = live.match.competitors.toSorted((a, b) => a.order - b.order);
    const headshot = (competitor: EspnCompetitor) => ranks.find((rank) => rank.athlete.id === competitor.id)?.athlete.headshot;
    const sets = (first.linescores ?? []).map((set, index) => `${set.value}–${second.linescores?.[index]?.value ?? 0}`);

    return (
        <article className="flex flex-col gap-6 rounded-3xl bg-brand-deep p-5 text-white md:p-8">
            <div className="flex flex-col gap-2">
                <p className="w-fit rounded-full bg-ball px-2.5 py-1 text-[10px] font-bold text-ink uppercase">En direct</p>
                <p className="font-display text-sm font-bold md:text-base">
                    {live.eventName} · {live.match.round.displayName}
                </p>
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-4">
                {[first, second].map((competitor, index) => (
                    <div key={competitor.id} className={`flex flex-col items-center gap-3 ${index === 1 ? "col-start-3" : ""}`}>
                        <span className="w-28 md:w-40 [&>img]:h-auto [&>img]:w-full">
                            <Portrait src={headshot(competitor)} size={160} />
                        </span>
                        <Link
                            href={`/joueurs/${competitor.id}?circuit=${live.tour}`}
                            className="text-center font-display text-sm font-bold hover:underline md:text-lg"
                        >
                            {competitor.athlete.displayName}
                        </Link>
                    </div>
                ))}
                <span aria-hidden="true" className="col-start-2 row-start-1 self-center font-display text-xl font-bold text-ball">
                    VS
                </span>
            </div>
            <p className="text-center font-display text-xl font-bold tabular-nums md:text-2xl">
                <span className="sr-only">Score : </span>
                {sets.length > 0 ? sets.join(" ") : "0–0"}
            </p>
            <Link
                href={h2hHref({ tour: live.tour, first: first.id, second: second.id })}
                className="mx-auto flex min-h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold hover:bg-white hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
                Voir le face-à-face
            </Link>
        </article>
    );
}

function EventCard({ event, tour }: { event: EspnScoreboardEvent; tour: string }) {
    const dates = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "America/New_York" }).formatRange(
        new Date(event.date),
        new Date(event.endDate),
    );
    const state = event.status?.type.state ?? "pre";

    return (
        <article className="flex flex-col gap-3 rounded-3xl bg-brand-deep p-5 text-white md:p-8">
            <p className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${state === "in" ? "bg-ball text-ink" : "bg-white/15"}`}>
                {STATE_LABELS[state]} · {tour.toUpperCase()}
            </p>
            <h3 className="font-display text-2xl leading-tight font-bold md:text-[32px]">{event.name}</h3>
            <p className="text-sm text-white/80">
                {dates}
                {event.venue?.displayName ? ` · ${event.venue.displayName}` : ""}
            </p>
        </article>
    );
}
