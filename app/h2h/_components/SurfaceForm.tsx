import type { AcesSurfaceSplitsResponse } from "@/lib/types/acesapi";
import { SURFACE_LABELS, type Surface } from "@/lib/data/tournaments";
import type { H2hPlayer } from "../_lib/players";
import { percent } from "../_lib/format";

type SurfaceFormProps = {
    year: number;
    first: H2hPlayer;
    second: H2hPlayer;
    firstForm: AcesSurfaceSplitsResponse | null;
    secondForm: AcesSurfaceSplitsResponse | null;
};

const SURFACES: Surface[] = ["hard", "clay", "grass"];

const SURFACE_DOTS: Record<Surface, string> = {
    hard: "bg-hard",
    clay: "bg-clay",
    grass: "bg-grass",
};

function record(form: AcesSurfaceSplitsResponse | null, surface: Surface) {
    const split = form?.splits.find((entry) => entry.surface === surface);
    if (!split) {
        return undefined;
    }
    const played = split.wins + split.losses;
    return `${percent(split.wins, played)} % · ${split.wins} / ${played}`;
}

export default function SurfaceForm({ year, first, second, firstForm, secondForm }: SurfaceFormProps) {
    const sides = [
        { player: first, form: firstForm },
        { player: second, form: secondForm },
    ];

    return (
        <section aria-labelledby="form-title" className="flex flex-col gap-4 md:gap-6">
            <div className="flex flex-col gap-3">
                <p className="text-[11px] text-white/80 uppercase">02 / Forme sur chaque surface</p>
                <h2 id="form-title" className="font-display text-[32px] leading-[1.1] font-bold text-white md:text-[40px]">
                    La forme, au-delà du duel.
                </h2>
                <p className="text-[12px] text-white/80">Tous adversaires · Saison {year} · Victoires / matchs.</p>
            </div>
            <ul className="grid gap-3 md:grid-cols-3 md:gap-6">
                {SURFACES.map((surface) => (
                    <li key={surface} className="flex flex-col gap-4 rounded-2xl bg-white/10 p-5 md:p-6">
                        <p className="inline-flex min-h-8 w-fit items-center gap-2 rounded-full bg-white px-3 text-[12px] text-brand-deep">
                            <span aria-hidden="true" className={`size-2 rounded-full ${SURFACE_DOTS[surface]}`} />
                            {SURFACE_LABELS[surface]}
                        </p>
                        <dl className="flex flex-col gap-3">
                            {sides.map(({ player, form }) => (
                                <div key={player.id} className="flex flex-col gap-1">
                                    <dt className="text-[10px] text-white/80 uppercase">{player.lastName}</dt>
                                    <dd className="font-display text-2xl font-bold text-white">{form ? (record(form, surface) ?? "Pas de match") : "—"}</dd>
                                </div>
                            ))}
                        </dl>
                    </li>
                ))}
            </ul>
        </section>
    );
}
