import type { Tour } from "@/lib/espn";
import type { ParamValue } from "@/lib/params";

export type Slot = 1 | 2;

export function toPlayerId(value: ParamValue) {
    const id = Array.isArray(value) ? value[0] : value;
    return id && /^\d+$/.test(id) ? id : undefined;
}

export function toSlot(value: ParamValue): Slot | undefined {
    const slot = Array.isArray(value) ? value[0] : value;
    return slot === "1" ? 1 : slot === "2" ? 2 : undefined;
}

type H2hLink = {
    tour: Tour;
    first?: string;
    second?: string;
    replace?: Slot;
    allDuels?: boolean;
};

export function h2hHref({ tour, first, second, replace, allDuels }: H2hLink) {
    const params = new URLSearchParams({ circuit: tour });
    if (first) {
        params.set("joueur1", first);
    }
    if (second) {
        params.set("joueur2", second);
    }
    if (replace) {
        params.set("remplacer", String(replace));
    }
    if (allDuels) {
        params.set("duels", "tous");
    }
    return `/h2h?${params}`;
}
