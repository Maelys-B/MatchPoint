import type { Tour } from "@/lib/espn";

export function drawHref(id: string, tour: Tour, round?: string) {
    const params = new URLSearchParams({ circuit: tour });
    if (round) {
        params.set("tour", round);
    }
    return `/tournois/${id}?${params.toString()}`;
}

export function matchHref(id: string, tour: Tour, matchId: string) {
    return `/tournois/${id}/matchs/${matchId}?circuit=${tour}`;
}
