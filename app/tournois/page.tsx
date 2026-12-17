import { Suspense } from "react";
import { connection } from "next/server";
import { getCalendar, getDraw, type Tour } from "@/lib/espn";
import Loading from "@/components/Loading";
import { toDayKey } from "@/lib/slams";
import { PAGE_SIZE, archiveYears, calendarHref, toCircuit, toCount, toOrder, toView, toYear } from "./_lib/params";
import { endDay, isOngoing, isUpcoming, mergeCalendars, type CalendarEntry } from "./_lib/calendar";
import CalendarFilters from "./_components/CalendarFilters";
import SlamHero from "./_components/SlamHero";
import UpcomingList from "./_components/UpcomingList";
import PastList from "./_components/PastList";

type SearchParams = PageProps<"/tournois">["searchParams"];

const TITLES = {
    "a-venir": ["Le prochain", "terrain de jeu."],
    passes: ["Les saisons", "laissent une trace."],
};

export default function TournamentsPage({ searchParams }: PageProps<"/tournois">) {
    return (
        <section className="page-container flex flex-col gap-10 pt-6 pb-16 md:gap-16 md:pt-10 md:pb-24">
            <Suspense fallback={<Loading />}>
                <Calendar searchParams={searchParams} />
            </Suspense>
        </section>
    );
}

async function hasLiveMatch(entry: CalendarEntry) {
    const draws = await Promise.all(entry.tours.map((tour) => getDraw(tour, entry.id, entry.start, entry.end).catch(() => [])));
    return draws.flat().some((match) => match.state === "in");
}

async function Calendar({ searchParams }: { searchParams: SearchParams }) {
    await connection();
    const search = await searchParams;
    const circuit = toCircuit(search.circuit);
    const view = toView(search.vue);
    const today = toDayKey(new Date(), "Europe/Paris");
    const currentYear = Number(today.slice(0, 4));
    const year = toYear(search.annee, currentYear);
    const count = toCount(search.nombre);
    const order = toOrder(search.ordre);

    const tours: Tour[] = circuit === "tous" ? ["atp", "wta"] : [circuit];
    const years = view === "a-venir" ? [currentYear, currentYear + 1] : [year];
    const calendars = await Promise.all(
        tours.flatMap((tour) => years.map((season) => getCalendar(tour, season).catch(() => []))),
    );
    const entries = mergeCalendars(calendars);

    const ongoing = entries.filter((entry) => isOngoing(entry, today));
    const upcoming = entries.filter((entry) => isUpcoming(entry, today) && !isOngoing(entry, today));
    const nextSlam = [...ongoing, ...upcoming].find((entry) => entry.major);
    const liveChecks = await Promise.all(ongoing.map(hasLiveMatch));
    const live = ongoing.filter((_, index) => liveChecks[index]).map((entry) => entry.id);
    const finished = entries.filter((entry) => endDay(entry) < today);
    const past = order === "recent" ? finished.toReversed() : finished;
    const [titleStart, titleEnd] = TITLES[view];

    return (
        <>
            <header className="flex flex-col gap-6 md:gap-8">
                <div className="flex flex-col gap-4">
                    <p className="text-[11px] text-muted uppercase">Le calendrier</p>
                    <h1 className="font-display text-[44px] leading-[1.05] font-bold text-ink md:text-[64px]">
                        {titleStart}
                        <br />
                        {titleEnd}
                    </h1>
                    <p className="text-[13px] text-muted">De Brisbane à New York, suivez le fil de la saison.</p>
                </div>
                <CalendarFilters circuit={circuit} view={view} year={year} order={order} years={archiveYears(currentYear)} />
            </header>

            {view === "a-venir" ? (
                <>
                    {nextSlam && <SlamHero entry={nextSlam} today={today} />}
                    {ongoing.length > 0 && <UpcomingList id="ongoing-title" title="En cours" entries={ongoing} live={live} />}
                    <UpcomingList
                        id="upcoming-title"
                        title="À venir"
                        entries={upcoming.slice(0, count)}
                        moreHref={upcoming.length > count ? calendarHref({ circuit, view, count: count + PAGE_SIZE }) : undefined}
                        lessHref={count > PAGE_SIZE ? calendarHref({ circuit, view, count: count - PAGE_SIZE }) : undefined}
                    />
                </>
            ) : (
                <PastList entries={past} year={year} isCurrentYear={year === currentYear} />
            )}
        </>
    );
}
