import type { Tour } from "@/lib/espn";

type ParamValue = string | string[] | undefined;

export const PLAYERS_PER_PAGE = 15;

export function toTour(value: ParamValue): Tour {
    const tour = Array.isArray(value) ? value[0] : value;
    return tour === "wta" ? "wta" : "atp";
}

export function toCountry(value: ParamValue): string | undefined {
    const country = Array.isArray(value) ? value[0] : value;
    return country || undefined;
}

export function toQuery(value: ParamValue): string | undefined {
    const query = (Array.isArray(value) ? value[0] : value)?.trim();
    return query || undefined;
}

export function toPage(value: ParamValue, pageCount: number): number {
    const page = Number(Array.isArray(value) ? value[0] : value);
    return Number.isInteger(page) && page >= 1 ? Math.min(page, pageCount) : 1;
}

export function trend(value: string): number {
    const places = Number(value);
    return Number.isNaN(places) ? 0 : places;
}

export function todayInParis(): string {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Paris",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}
