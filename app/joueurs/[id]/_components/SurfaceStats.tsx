"use client";

import { useState, type SyntheticEvent } from "react";
import type { Tour } from "@/lib/espn";
import type { AcesSurface, AcesSurfaceSplitsResponse } from "@/lib/types/acesapi";

const SURFACES: { surface: AcesSurface; label: string }[] = [
    { surface: "hard", label: "Dur" },
    { surface: "clay", label: "Terre battue" },
    { surface: "grass", label: "Gazon" },
];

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
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-display font-bold text-ink md:p-5 md:text-lg [&::-webkit-details-marker]:hidden">
                Performances par surface
                <span aria-hidden="true" className="text-xl text-brand-deep group-open:hidden">+</span>
                <span aria-hidden="true" className="hidden text-xl text-brand-deep group-open:inline">−</span>
            </summary>

            <div aria-live="polite" className="px-4 pb-4 md:px-5 md:pb-5">
                {state.status === "loading" && <p className="text-[13px] text-muted">Service en cours…</p>}
                {state.status === "error" && <p className="text-[13px] text-muted">Données indisponibles.</p>}
                {state.status === "done" && (
                    <dl className="grid grid-cols-3 gap-3 md:gap-4">
                        {SURFACES.map(({ surface, label }) => {
                            const split = state.data.splits.find((entry) => entry.surface === surface);
                            const played = split ? split.wins + split.losses : 0;

                            return (
                                <div key={surface} className="flex flex-col gap-1">
                                    <dt className="text-[11px] text-muted uppercase">{label}</dt>
                                    <dd className="font-display text-2xl font-bold text-ink md:text-3xl">
                                        {split && played > 0 ? `${Math.round(split.win_pct * 100)} %` : "—"}
                                    </dd>
                                    <dd className="text-xs text-muted">
                                        {split && played > 0 ? `${split.wins} / ${played} matchs` : "Aucun match"}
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
