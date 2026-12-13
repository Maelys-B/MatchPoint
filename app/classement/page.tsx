import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import Form from "next/form";
import { getRankings, type Tour } from "@/lib/espn";
import type { EspnRank } from "@/lib/types/espn";
import Portrait from "@/components/Portrait";
import SelectPays from "@/components/SelectPays";
import Chargement from "@/components/Chargement"

type SearchParams = PageProps<"/classement">["searchParams"];

function toTour(value: string | string[] | undefined): Tour {
    const circuit = Array.isArray(value) ? value[0] : value;
    return circuit === "wta" ? "wta" : "atp";
}

function toPays(value: string | string[] | undefined): string | undefined {
    const pays = Array.isArray(value) ? value[0] : value;
    return pays || undefined;
}

function trend(value: string): number {
    const places = Number(value);
    return Number.isNaN(places) ? 0 : places;
}

function Evolution({ places }: { places: number }) {
    if (places === 0) {
        return (
            <span>
                <span aria-hidden="true">–</span>
                <span className="sr-only">stable</span>
            </span>
        );
    }

    const monte = places > 0;
    const nombre = Math.abs(places);

    return (
        <span>
            <span aria-hidden="true">
                {monte ? "↑" : "↓"}
                {nombre}
            </span>
            <span className="sr-only">
                {monte ? "gagne" : "perd"} {nombre} {nombre > 1 ? "places" : "place"}
            </span>
        </span>
    );
}

function Podium({ joueurs }: { joueurs: EspnRank[] }) {
    return (
        <section aria-labelledby="titre-podium">
            <h2 id="titre-podium" className="sr-only">Podium</h2>
            <ol className="flex flex-col gap-2 md:flex-row md:gap-6">
                {joueurs.map((rang, index) => (
                    <li
                        key={rang.athlete.id}
                        className={`flex items-center gap-3.5 rounded-2xl p-2 font-display font-bold leading-[1.1] md:flex-1 md:flex-col md:items-start md:gap-3 md:p-6 ${
                            index === 0 ? "bg-brand-deep text-white" : "bg-white text-ink"
                        }`}
                    >
                        <span
                            className={`w-8 shrink-0 self-start text-2xl md:w-auto md:text-5xl ${
                                index === 0 ? "text-ball" : "text-brand-deep"
                            }`}
                        >
                            {String(rang.current).padStart(2, "0")}
                        </span>
                        <span className="size-14 shrink-0 md:h-45 md:w-full [&>img]:size-full [&>img]:object-contain">
                            <Portrait src={rang.athlete.headshot} taille={180} />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-1 md:w-full md:gap-3">
                            <span className="text-[15px] md:text-[27px]">
                                <span className="md:hidden">{rang.athlete.shortname}</span>
                                <span className="hidden md:inline">{rang.athlete.displayName}</span>
                            </span>
                            <span className="text-xs md:text-sm">
                                {rang.points.toLocaleString("fr-FR")}
                                <span className="hidden md:inline"> POINTS</span>
                            </span>
                        </span>
                    </li>
                ))}
            </ol>
        </section>
    );
}

function CourseAuTrone({ joueurs, circuit }: { joueurs: EspnRank[]; circuit: string }) {
    const pointsLeader = joueurs[0].points;

    return (
        <section aria-labelledby="titre-course" className="flex flex-col gap-6">
            <h2 id="titre-course" className="font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[44px]">
                La course au trône
            </h2>
            <p className="text-[11px] text-muted">{circuit} · TOP 5 · Points et écart au n°1</p>
            <ol className="flex flex-col gap-6">
                {joueurs.map((rang) => {
                    const ecart = pointsLeader - rang.points;

                    return (
                        <li key={rang.athlete.id} className="flex flex-col gap-2">
                            <div className="flex items-baseline gap-2 md:gap-6">
                                <span className="w-6 shrink-0 text-[11px] text-muted">
                                    {String(rang.current).padStart(2, "0")}
                                </span>
                                <span className="min-w-0 flex-1 truncate font-display text-[15px] font-bold text-ink md:text-xl">
                                    {rang.athlete.lastName}
                                </span>
                                <span className="w-15 shrink-0 text-right font-display text-[15px] font-bold text-ink">
                                    {rang.points}
                                </span>
                                <span className="w-15 shrink-0 text-right text-[11px] text-muted md:w-25">
                                    {ecart === 0 ? "Écart 0" : `−${ecart}`}
                                </span>
                            </div>
                            <div aria-hidden="true" className="h-1.5">
                                <div
                                    className={`h-full rounded-full ${ecart === 0 ? "bg-brand-deep" : "bg-brand"}`}
                                    style={{ width: `${(rang.points / pointsLeader) * 100}%` }}
                                />
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}

function ListeMouvements({ titre, joueurs }: { titre: string; joueurs: EspnRank[] }) {
    if (joueurs.length === 0) {
        return null;
    }

    return (
        <div>
            <h3>{titre}</h3>
            <ol>
                {joueurs.map((rang) => (
                    <li key={rang.athlete.id}>
                        <Portrait src={rang.athlete.headshot} taille={40} />
                        <span>{rang.athlete.displayName}</span>
                        <span>{rang.current}e</span>
                        <Evolution places={trend(rang.trend)} />
                    </li>
                ))}
            </ol>
        </div>
    );
}

function Mouvements({ joueurs }: { joueurs: EspnRank[] }) {
    const mouvements = joueurs.filter((rang) => trend(rang.trend) !== 0);

    const montees = mouvements
        .filter((rang) => trend(rang.trend) > 0)
        .sort((a, b) => trend(b.trend) - trend(a.trend))
        .slice(0, 1);

    const descentes = mouvements
        .filter((rang) => trend(rang.trend) < 0)
        .sort((a, b) => trend(a.trend) - trend(b.trend))
        .slice(0, 1);

    return (
        <section aria-labelledby="titre-mouvements">
            <h2 id="titre-mouvements">Mouvements de la semaine</h2>
            {mouvements.length === 0 ? (
                <p>Pas de mouvement cette semaine, le classement reprend en janvier.</p>
            ) : (
                <>
                    <ListeMouvements titre="En hausse" joueurs={montees} />
                    <ListeMouvements titre="En baisse" joueurs={descentes} />
                </>
            )}
        </section>
    );
}

const ONGLETS: { tour: Tour; label: string }[] = [
    { tour: "atp", label: "ATP" },
    { tour: "wta", label: "WTA" },
];

export default function ClassementPage({ searchParams }: PageProps<"/classement">) {
    return (
        <section className="page-container flex flex-col gap-10 pt-6 pb-16 md:gap-16 md:pt-10 md:pb-24">
            <Suspense fallback={<Chargement />}>
                <Classement searchParams={searchParams} />
            </Suspense>
        </section>
    );
}

async function Classement({ searchParams }: { searchParams: SearchParams }) {
    const params = await searchParams;
    const tour = toTour(params.circuit);
    const pays = toPays(params.pays);

    const data = await getRankings(tour);
    const classement = data.rankings[0];
    const joueurs = classement.ranks.slice(0, 150);

    const listePays = [...new Set(joueurs.map((rang) => rang.athlete.flagAltText))].sort((a, b) => a.localeCompare(b));

    const joueursFiltres = pays ? joueurs.filter((rang) => rang.athlete.flagAltText === pays) : joueurs;

    const dateMaj = new Date(classement.update).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    return (
        <>
            <div className="flex flex-col gap-6 md:gap-8">
                <p className="text-[11px] text-muted uppercase">Le baromètre du circuit</p>
                <h1 className="font-display text-[44px] leading-[1.1] font-bold text-ink md:text-7xl">
                    La hiérarchie
                    <br />
                    du jeu.
                </h1>
                <p className="text-[11px] text-muted">Classement mondial · {dateMaj}</p>

                <nav aria-label="Circuit">
                    <ul className="flex gap-2">
                        {ONGLETS.map((onglet) => (
                            <li key={onglet.tour}>
                                <Link
                                    href={`/classement?circuit=${onglet.tour}`}
                                    aria-current={onglet.tour === tour ? "page" : undefined}
                                    className="flex min-h-11 w-19 items-center justify-center rounded-[22px] bg-white text-xs text-muted transition-colors hover:text-brand-deep aria-[current=page]:bg-brand-deep aria-[current=page]:text-white"
                                >
                                    {onglet.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <Podium joueurs={joueurs.slice(0, 3)} />
            </div>
            <CourseAuTrone joueurs={joueurs.slice(0, 5)} circuit={classement.name} />

            <Form action="/classement" scroll={false}>
                <input type="hidden" name="circuit" value={tour} />
                <SelectPays key={`${tour}-${pays}`} listePays={listePays} paysChoisi={pays} />
                <noscript>
                    <button type="submit">Filtrer</button>
                </noscript>
            </Form>

            {joueursFiltres.length === 0 ? (
                <p>Balle out ! Aucun joueur trouvé</p>
            ) : (
                <table>
                    <thead>
                        <tr>
                            <th scope="col">Rang</th>
                            <th scope="col">Joueur</th>
                            <th scope="col">Pays</th>
                            <th scope="col">Points</th>
                        </tr>
                    </thead>
                    <tbody>
                        {joueursFiltres.map((rang) => (
                            <tr key={rang.athlete.id}>
                                <td>
                                    {rang.current} <Evolution places={trend(rang.trend)} />
                                </td>
                                <td>
                                    <Portrait src={rang.athlete.headshot} taille={40} />
                                    {rang.athlete.displayName}
                                </td>
                                <td>
                                    <Image src={rang.athlete.flag} alt={rang.athlete.flagAltText} width={24} height={24} />
                                </td>
                                <td>{rang.points.toLocaleString("fr-FR")}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <Mouvements joueurs={joueurs.slice(0, 100)} />
        </>
    );
}
