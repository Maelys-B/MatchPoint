import { getCalendar, getDraw, type Tour } from "@/lib/espn";
import { mergeCalendars } from "../../_lib/calendar";
import { buildRounds } from "./draw";

const TOURS: Tour[] = ["atp", "wta"];

export async function getTournament(id: string, requested: Tour) {
    const year = Number(id.split("-")[1]);
    if (!Number.isInteger(year)) {
        return null;
    }

    const calendars = await Promise.all(TOURS.map((tour) => getCalendar(tour, year).catch(() => [])));
    const entry = mergeCalendars(calendars).find((candidate) => candidate.id === id);
    if (!entry) {
        return null;
    }

    const tour = entry.tours.includes(requested) ? requested : entry.tours[0];
    const rounds = buildRounds(await getDraw(tour, id, entry.start, entry.end));
    return { entry, tour, rounds };
}
