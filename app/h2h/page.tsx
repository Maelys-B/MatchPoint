import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import Loading from "@/components/Loading";
import type { Tour } from "@/lib/espn";
import { getHeadToHead } from "@/lib/acesapi";
import { toQuery, toTour } from "@/lib/params";
import { toDayKey } from "@/lib/slams";
import { h2hHref, toPlayerId, toSlot } from "./_lib/params";
import { getPlayer, getRanks, getSeason, getSurfaceForm, type H2hPlayer } from "./_lib/players";
import { formatNumber } from "./_lib/format";
import PlayerColumn from "./_components/PlayerColumn";
import PlayerPicker from "./_components/PlayerPicker";
import { H2hScore, H2hSurfaces } from "./_components/H2hRecord";
import H2hMessage from "./_components/H2hMessage";
import LastDuels from "./_components/LastDuels";
import SurfaceForm from "./_components/SurfaceForm";
import CompareRows from "./_components/CompareRows";

type H2hProps = Pick<PageProps<"/h2h">, "searchParams">;

const TOURS: Tour[] = ["atp", "wta"];

const pillClass =
    "flex min-h-11 min-w-16 items-center justify-center rounded-full px-4 font-display text-[13px] font-bold transition-colors aria-[current=page]:bg-ball aria-[current=page]:text-brand-deep bg-white/10 text-white hover:bg-white/20";

export default function H2hPage({ searchParams }: PageProps<"/h2h">) {
    return (
        <section data-surface="dark" className="page-container flex flex-col gap-16 pt-6 pb-16 text-white md:gap-20 md:pt-10 md:pb-24">
            <Suspense fallback={<Loading />}>
                <H2h searchParams={searchParams} />
            </Suspense>
        </section>
    );
}

async function H2h({ searchParams }: H2hProps) {
    await connection();
    const search = await searchParams;
    const tour = toTour(search.circuit);
    const ranks = await getRanks(tour);

    const first = toPlayerId(search.joueur1) ?? ranks[0]?.athlete.id;
    const second = toPlayerId(search.joueur2) ?? (search.joueur1 ? undefined : ranks.find((rank) => rank.athlete.id !== first)?.athlete.id);
    const slot = toSlot(search.remplacer);
    const query = toQuery(search.q);
    const allDuels = search.duels === "tous";
    const year = Number(toDayKey(new Date(), "Europe/Paris").slice(0, 4));

    const [firstPlayer, secondPlayer] = await Promise.all([
        first ? getPlayer(tour, first, ranks) : null,
        second ? getPlayer(tour, second, ranks) : null,
    ]);
    const samePlayer = first !== undefined && first === second;
    const h2h = firstPlayer && secondPlayer && !samePlayer ? await getHeadToHead(tour, firstPlayer.id, secondPlayer.id).catch(() => null) : null;

    const current = h2hHref({ tour, first, second });
    const replaceHref = (replace: 1 | 2) => h2hHref({ tour, first, second, replace });
    const missing = !firstPlayer ? 1 : second && !secondPlayer ? 2 : undefined;

    function center() {
        if (missing) {
            return (
                <H2hMessage
                    eyebrow="Données non disponibles"
                    title="Données indisponibles pour ce joueur"
                    text={`Le chargement du joueur ${missing} a échoué. Aucun zéro ni pourcentage ne remplace une donnée manquante.`}
                    action="Réessayer"
                    href={current}
                />
            );
        }
        if (!second) {
            return (
                <H2hMessage
                    eyebrow="Face-à-face"
                    title="Choisissez un adversaire"
                    text={`Sélectionnez un deuxième joueur pour afficher son bilan face à ${firstPlayer?.name}.`}
                    action="Choisir un joueur"
                    href={replaceHref(2)}
                />
            );
        }
        if (samePlayer) {
            return (
                <H2hMessage
                    eyebrow="Même joueur"
                    title="Choisissez deux joueurs différents"
                    text="Un face-à-face oppose deux joueurs. Remplacez l'un des deux pour afficher leur bilan."
                    action="Changer le duel"
                    href={replaceHref(2)}
                />
            );
        }
        if (!h2h) {
            return (
                <H2hMessage
                    eyebrow="Données non disponibles"
                    title="Le bilan des confrontations est indisponible"
                    text="Le service AcesAPI n'a pas répondu. Le profil et la saison restent affichés plus bas."
                    action="Réessayer"
                    href={current}
                />
            );
        }
        if (h2h.summary.matches === 0) {
            return (
                <H2hMessage
                    eyebrow="Premier duel à venir"
                    title="Ces deux joueurs ne se sont jamais rencontrés sur le circuit principal"
                    text="Aucun bilan ni historique à afficher. Le profil et la forme ne sont pas déduits de l'absence de duel."
                    action="Changer le duel"
                    href={replaceHref(2)}
                />
            );
        }
        return null;
    }

    const message = center();
    const hasDuels = !message && h2h && firstPlayer && secondPlayer;

    return (
        <>
            <header className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                <div className="flex flex-col gap-4">
                    <p className="text-[11px] text-white/80 uppercase">Le face-à-face / {tour.toUpperCase()}</p>
                    <h1 className="font-display text-[44px] leading-[1.05] font-bold md:text-[64px]">
                        Deux jeux. <br className="md:hidden" />
                        Une rivalité.
                    </h1>
                </div>
                <nav aria-label="Circuit">
                    <ul className="flex gap-2 md:pt-2">
                        {TOURS.map((candidate) => (
                            <li key={candidate}>
                                <Link href={h2hHref({ tour: candidate })} aria-current={candidate === tour ? "page" : undefined} className={pillClass}>
                                    {candidate.toUpperCase()}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </header>

            {slot && <PlayerPicker tour={tour} slot={slot} first={first} second={second} query={query} ranks={ranks} />}

            <div className="-mt-4 grid gap-8 md:-mt-8 md:grid-cols-[1fr_2fr_1fr] md:gap-x-6 lg:gap-x-10">
                <PlayerColumn player={firstPlayer} tour={tour} changeHref={replaceHref(1)} className="md:col-start-1 md:row-span-2 md:row-start-1" />
                {hasDuels ? (
                    <>
                        <div className="md:col-start-2 md:row-start-1">
                            <H2hScore h2h={h2h} first={firstPlayer} second={secondPlayer} />
                        </div>
                        <PlayerColumn player={secondPlayer} tour={tour} changeHref={replaceHref(2)} className="md:col-start-3 md:row-span-2 md:row-start-1" />
                        <div className="md:col-start-2 md:row-start-2">
                            <H2hSurfaces h2h={h2h} first={firstPlayer} second={secondPlayer} />
                        </div>
                    </>
                ) : (
                    <>
                        <div className="md:col-start-2 md:row-span-2 md:row-start-1 md:self-center">{message}</div>
                        <PlayerColumn player={secondPlayer} pending={!second} tour={tour} changeHref={replaceHref(2)} className="md:col-start-3 md:row-span-2 md:row-start-1" />
                    </>
                )}
            </div>

            {hasDuels && (
                <LastDuels
                    matches={h2h.matches}
                    first={firstPlayer}
                    second={secondPlayer}
                    tour={tour}
                    all={allDuels}
                    moreHref={h2hHref({ tour, first, second, allDuels: true })}
                    lessHref={`${current}#duels-title`}
                />
            )}

            {firstPlayer && secondPlayer && !samePlayer && (
                <Suspense fallback={<Loading />}>
                    <Comparison tour={tour} year={year} first={firstPlayer} second={secondPlayer} />
                </Suspense>
            )}
        </>
    );
}

async function Comparison({ tour, year, first, second }: { tour: Tour; year: number; first: H2hPlayer; second: H2hPlayer }) {
    const [firstForm, secondForm, firstSeason, secondSeason] = await Promise.all([
        getSurfaceForm(tour, first.id, year),
        getSurfaceForm(tour, second.id, year),
        getSeason(tour, first.id, year),
        getSeason(tour, second.id, year),
    ]);

    const prize = (value?: number) => (value !== undefined ? `${formatNumber(value)} $` : undefined);
    const profile = [
        { label: `Rang ${tour.toUpperCase()}`, first: first.rank, second: second.rank },
        { label: "Points", first: first.points && formatNumber(first.points), second: second.points && formatNumber(second.points) },
        { label: "Âge", first: first.age && `${first.age} ans`, second: second.age && `${second.age} ans` },
        { label: "Taille", first: first.height && `${first.height} cm`, second: second.height && `${second.height} cm` },
        { label: "Main", first: first.hand, second: second.hand },
        { label: "Nationalité", first: first.country, second: second.country },
        { label: "Débuts professionnels", first: first.debut, second: second.debut },
    ];
    const season = [
        { label: "Victoires", first: firstSeason.won, second: secondSeason.won },
        { label: "Défaites", first: firstSeason.lost, second: secondSeason.lost },
        { label: "Titres", first: firstSeason.titles, second: secondSeason.titles },
        { label: "Gains de l'année", first: prize(firstSeason.prize), second: prize(secondSeason.prize) },
    ];

    return (
        <>
            <SurfaceForm year={year} first={first} second={second} firstForm={firstForm} secondForm={secondForm} />
            <CompareRows
                id="profile-title"
                eyebrow="03 / Profil comparé"
                title="Deux profils, en miroir."
                note={`Classement ${tour.toUpperCase()} actuel et profils fournis par ESPN.`}
                firstName={first.name}
                secondName={second.name}
                rows={profile}
            />
            <CompareRows
                id="season-title"
                eyebrow="04 / Saison en cours"
                title="La saison en chiffres."
                note={`Saison ${year} · Simple · Données ESPN.`}
                firstName={first.name}
                secondName={second.name}
                rows={season}
            />
        </>
    );
}
