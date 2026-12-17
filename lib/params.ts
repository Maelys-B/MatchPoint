import type { Tour } from "./espn";

export type ParamValue = string | string[] | undefined;

export function toTour(value: ParamValue): Tour {
    const tour = Array.isArray(value) ? value[0] : value;
    return tour === "wta" ? "wta" : "atp";
}

export function toQuery(value: ParamValue): string | undefined {
    const query = (Array.isArray(value) ? value[0] : value)?.trim();
    return query || undefined;
}