import { getCalendar, getDraw, getDrawPositions, type Tour } from "@/lib/espn";
import { mergeCalendars } from "../../_lib/calendar";
import { buildRounds, hasUnknownLinks } from "./draw";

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
    const draw = await getDraw(tour, id, entry.start, entry.end);
    let rounds = buildRounds(draw);
    if (hasUnknownLinks(rounds)) {
        rounds = buildRounds(draw, await getDrawPositions(tour, id).catch(() => []));
    }
    return { entry, tour, rounds };
}
