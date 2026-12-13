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
            <h2 id="titre-podium">Podium</h2>
            <ol>
                {joueurs.map((rang) => (
                    <li key={rang.athlete.id}>
                        <span>{rang.current}</span>
                        <Portrait src={rang.athlete.headshot} taille={120} />
                        <span>{rang.athlete.displayName}</span>
                        <span>{rang.points.toLocaleString("fr-FR")} pts</span>
                    </li>
                ))}
            </ol>
        </section>
    );
}

function CourseAuTrone({ joueurs }: { joueurs: EspnRank[] }) {
    const pointsLeader = joueurs[0].points;

    return (
        <section aria-labelledby="titre-course">
            <h2 id="titre-course">La course au trône</h2>
            <ol>
                {joueurs.map((rang) => {
                    const ecart = pointsLeader - rang.points;

                    return (
                        <li key={rang.athlete.id}>
                            <span>{rang.athlete.displayName}</span>
                            <span>{rang.points.toLocaleString("fr-FR")} pts</span>
                            <span>{ecart === 0 ? "Leader" : `−${ecart.toLocaleString("fr-FR")} pts`}</span>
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
        <section className="page-container flex flex-col gap-10 pt-4 pb-16 md:gap-20 md:pt-8 md:pb-24">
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
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div className="flex flex-col gap-2">
                    <h1 className="font-display text-4xl font-bold text-ink md:text-7xl">
                        Classement {classement.name}
                    </h1>
                    <p className="text-sm text-ink/60">Mis à jour le {dateMaj}</p>
                </div>

                <nav aria-label="Circuit">
                    <ul className="inline-flex rounded-full bg-brand-soft p-1">
                        {ONGLETS.map((onglet) => (
                            <li key={onglet.tour}>
                                <Link
                                    href={`/classement?circuit=${onglet.tour}`}
                                    aria-current={onglet.tour === tour ? "page" : undefined}
                                    className="flex min-h-11 items-center rounded-full px-6 font-display font-semibold text-brand-deep transition-colors hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand aria-[current=page]:bg-brand aria-[current=page]:text-white"
                                >
                                    {onglet.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>

            <Podium joueurs={joueurs.slice(0, 3)} />
            <CourseAuTrone joueurs={joueurs.slice(0, 5)} />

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
