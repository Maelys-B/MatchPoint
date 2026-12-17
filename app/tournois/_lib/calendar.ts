import type { CalendarPlayer, CalendarTournament, Tour } from "@/lib/espn";
import { toDayKey } from "@/lib/slams";

const TIME_ZONE = "America/New_York";

export type TournamentResult = {
    tour: Tour;
    winner?: CalendarPlayer;
    finalist?: CalendarPlayer;
};

export type CalendarEntry = {
    id: string;
    name: string;
    start: string;
    end: string;
    major: boolean;
    city?: string;
    tours: Tour[];
    results: TournamentResult[];
};

const shortRange = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", timeZone: TIME_ZONE });
const longRange = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: TIME_ZONE });
const slamRange = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: TIME_ZONE });

export function mergeCalendars(calendars: CalendarTournament[][]): CalendarEntry[] {
    const entries = new Map<string, CalendarEntry>();

    for (const tournament of calendars.flat()) {
        const result = { tour: tournament.tour, winner: tournament.winner, finalist: tournament.finalist };
        const entry = entries.get(tournament.id);

        if (entry) {
            entry.tours.push(tournament.tour);
            entry.results.push(result);
            continue;
        }
        entries.set(tournament.id, {
            id: tournament.id,
            name: tournament.name,
            start: tournament.start,
            end: tournament.end,
            major: tournament.major,
            city: tournament.city,
            tours: [tournament.tour],
            results: [result],
        });
    }

    return [...entries.values()].sort((a, b) => a.start.localeCompare(b.start));
}

export function startDay(entry: CalendarEntry) {
    return toDayKey(entry.start, TIME_ZONE);
}

export function endDay(entry: CalendarEntry) {
    return toDayKey(new Date(Date.parse(entry.end) - 1), TIME_ZONE);
}

export function isUpcoming(entry: CalendarEntry, today: string) {
    return endDay(entry) >= today;
}

export function isOngoing(entry: CalendarEntry, today: string) {
    return startDay(entry) <= today && endDay(entry) >= today;
}

function range(format: Intl.DateTimeFormat, entry: CalendarEntry) {
    return format.formatRange(new Date(entry.start), new Date(Date.parse(entry.end) - 1));
}

export function shortDates(entry: CalendarEntry) {
    return range(shortRange, entry).replaceAll(".", "").toUpperCase();
}

export function longDates(entry: CalendarEntry) {
    return range(longRange, entry);
}

export function slamDates(entry: CalendarEntry) {
    return range(slamRange, entry);
}

export function categoryLabel(entry: CalendarEntry) {
    return entry.major ? "Grand Chelem" : entry.tours.map((tour) => tour.toUpperCase()).join(" · ");
}
