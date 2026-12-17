import type { Tour } from "@/lib/espn";
import type { ParamValue } from "@/lib/params";

export type Circuit = Tour | "tous";
export type View = "a-venir" | "passes";
export type Order = "recent" | "chrono";

const FIRST_ARCHIVE_YEAR = 2007;
export const PAGE_SIZE = 10;

function first(value: ParamValue) {
    return Array.isArray(value) ? value[0] : value;
}

export function toCircuit(value: ParamValue): Circuit {
    const circuit = first(value);
    return circuit === "atp" || circuit === "wta" ? circuit : "tous";
}

export function toView(value: ParamValue): View {
    return first(value) === "passes" ? "passes" : "a-venir";
}

export function archiveYears(currentYear: number) {
    return Array.from({ length: currentYear - FIRST_ARCHIVE_YEAR + 1 }, (_, index) => currentYear - index);
}

export function toYear(value: ParamValue, currentYear: number) {
    const year = Number(first(value));
    return archiveYears(currentYear).includes(year) ? year : currentYear;
}

export function toOrder(value: ParamValue): Order {
    return first(value) === "chrono" ? "chrono" : "recent";
}

export function toCount(value: ParamValue) {
    const count = Number(first(value));
    return Number.isInteger(count) && count > PAGE_SIZE ? count : PAGE_SIZE;
}

type CalendarLink = {
    circuit: Circuit;
    view: View;
    year?: number;
    order?: Order;
    count?: number;
};

export function calendarHref({ circuit, view, year, order, count }: CalendarLink) {
    const params = new URLSearchParams();
    if (circuit !== "tous") {
        params.set("circuit", circuit);
    }
    if (view === "passes") {
        params.set("vue", view);
        if (year !== undefined) {
            params.set("annee", String(year));
        }
        if (order === "chrono") {
            params.set("ordre", order);
        }
    }
    if (count !== undefined && count > PAGE_SIZE) {
        params.set("nombre", String(count));
    }
    const query = params.toString();
    return query ? `/tournois?${query}` : "/tournois";
}
