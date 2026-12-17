"use client";

import { useState, type SyntheticEvent } from "react";
import type { Tour } from "@/lib/espn";
import type { AcesSurface, AcesSurfaceSplitsResponse } from "@/lib/types/acesapi";
import CourtLines from "@/components/CourtLines";

const SURFACES: { surface: AcesSurface; label: string }[] = [
    { surface: "hard", label: "Dur" },
    { surface: "clay", label: "Terre" },
    { surface: "grass", label: "Gazon" },
];

const COURT_COLORS: Record<AcesSurface, string> = {
    hard: "bg-hard",
    clay: "bg-clay",
    grass: "bg-grass",
};

type State =
    | { status: "idle" | "loading" | "error" }
    | { status: "done"; data: AcesSurfaceSplitsResponse };

export default function SurfaceStats({ tour, id, season }: { tour: Tour; id: string; season: number }) {
    const [state, setState] = useState<State>({ status: "idle" });

    async function load() {
        setState({ status: "loading" });
        try {
            const response = await fetch(`/api/surface?circuit=${tour}&id=${id}&season=${season}`);
            if (!response.ok) {
                throw new Error(`${response.status}`);
            }
            setState({ status: "done", data: await response.json() });
        } catch {
            setState({ status: "error" });
        }
    }

    function handleToggle(event: SyntheticEvent<HTMLDetailsElement>) {
        if (event.currentTarget.open && (state.status === "idle" || state.status === "error")) {
            load();
        }
    }

    return (
        <details onToggle={handleToggle} className="group rounded-2xl bg-white">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 p-5 font-display font-bold text-ink md:px-6 md:py-6 md:text-2xl [&::-webkit-details-marker]:hidden">
                Performances par surface
                <span aria-hidden="true" className="text-xl text-brand-deep group-open:hidden">+</span>
                <span aria-hidden="true" className="hidden text-xl text-brand-deep group-open:inline">−</span>
            </summary>

            <div aria-live="polite" className="px-5 pb-5 md:px-6 md:pb-6">
                {state.status === "loading" && <p className="text-[13px] text-muted">Service en cours…</p>}
                {state.status === "error" && <p className="text-[13px] text-muted">Données indisponibles.</p>}
                {state.status === "done" && (
                    <dl className="grid grid-cols-3 gap-2 md:gap-6">
                        {SURFACES.map(({ surface, label }) => {
                            const split = state.data.splits.find((entry) => entry.surface === surface);
                            const played = split ? split.wins + split.losses : 0;
                            const hasMatches = split !== undefined && played > 0;

                            return (
                                <div key={surface} className="flex flex-col">
                                    <dt className="order-2 mt-3 font-display text-[11px] font-bold text-brand-deep md:mt-4 md:text-[13px]">
                                        {label}
                                    </dt>
                                    <dd className={`relative order-1 flex aspect-5/6 items-center justify-center rounded-lg md:aspect-15/7 ${COURT_COLORS[surface]}`}>
                                        <span className="absolute inset-2 md:inset-3">
                                            <CourtLines className="size-full text-white/30" />
                                        </span>
                                        <span className="relative font-display text-xl font-bold text-white md:text-4xl">
                                            {hasMatches ? `${Math.round(split.win_pct * 100)} %` : "—"}
                                        </span>
                                    </dd>
                                    <dd className="order-3 mt-2 text-[11px] text-muted md:mt-3 md:text-xs">
                                        {hasMatches ? (
                                            <>
                                                {split.wins} / {played}
                                                <span className="hidden md:inline"> matchs</span>
                                            </>
                                        ) : (
                                            "Aucun match"
                                        )}
                                    </dd>
                                </div>
                            );
                        })}
                    </dl>
                )}
            </div>
        </details>
    );
}
