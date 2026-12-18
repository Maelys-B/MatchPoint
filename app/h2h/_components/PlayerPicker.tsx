import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import Portrait from "@/components/Portrait";
import { countryName } from "@/lib/data/countries";
import { headshotUrl, searchPlayers, type Tour } from "@/lib/espn";
import type { EspnRank } from "@/lib/types/espn";
import { h2hHref, type Slot } from "../_lib/params";

type PlayerPickerProps = {
    tour: Tour;
    slot: Slot;
    first?: string;
    second?: string;
    query?: string;
    ranks: EspnRank[];
};

function normalize(value: string) {
    return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

async function searchOthers(query: string, tour: Tour, excluded: Set<string>) {
    const response = await searchPlayers(query).catch(() => ({ items: [] }));
    return response.items.filter((player) => player.league === tour && !excluded.has(player.id)).slice(0, 5);
}

export default async function PlayerPicker({ tour, slot, first, second, query, ranks }: PlayerPickerProps) {
    const other = slot === 1 ? second : first;
    const pick = (id: string) => h2hHref({ tour, first: slot === 1 ? id : first, second: slot === 2 ? id : second });
    const ranked = query
        ? ranks.filter((rank) => rank.athlete.id !== other && normalize(rank.athlete.displayName).includes(normalize(query))).slice(0, 5)
        : [];
    const excluded = new Set([...ranked.map((rank) => rank.athlete.id), ...(other ? [other] : [])]);
    const others = query ? await searchOthers(query, tour, excluded) : [];
    const empty = query && ranked.length === 0 && others.length === 0;

    return (
        <section aria-labelledby="picker-title" className="flex flex-col gap-4 rounded-2xl bg-white/10 p-5 text-white md:p-6">
            <div className="flex items-center justify-between gap-4">
                <h2 id="picker-title" className="font-display text-2xl font-bold">
                    Rechercher un joueur {slot}
                </h2>
                <Link href={h2hHref({ tour, first, second })} scroll={false} className="shrink-0 text-[13px] whitespace-nowrap text-white/80 hover:text-white hover:underline">
                    Fermer <span aria-hidden="true">×</span>
                </Link>
            </div>

            <Form action="/h2h" scroll={false} role="search">
                <input type="hidden" name="circuit" value={tour} />
                {first && <input type="hidden" name="joueur1" value={first} />}
                {second && <input type="hidden" name="joueur2" value={second} />}
                <input type="hidden" name="remplacer" value={slot} />
                <label htmlFor="h2h-search" className="sr-only">
                    Nom du joueur
                </label>
                <div className="relative">
                    <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-white/70" />
                    <input
                        id="h2h-search"
                        type="search"
                        name="q"
                        defaultValue={query}
                        placeholder="Rechercher un joueur par nom…"
                        autoComplete="off"
                        autoFocus
                        className="h-14 w-full rounded-xl border border-white/30 bg-white/10 pr-5 pl-13 text-[15px] text-white scheme-dark placeholder:text-white/60 focus:border-ball focus:outline-none"
                    />
                </div>
            </Form>

            {query && (
                <div className="flex flex-col gap-4 rounded-xl bg-brand-deep/60 p-4 md:p-5">
                    {ranked.length > 0 && (
                        <div className="flex flex-col gap-2">
                            <h3 className="font-display font-bold">Dans le classement</h3>
                            <ul>
                                {ranked.map((rank) => (
                                    <li key={rank.athlete.id} className="relative flex items-center gap-3 py-2">
                                        <span className="w-6 font-display text-[13px] font-bold">{String(rank.current).padStart(2, "0")}</span>
                                        <span className="size-9 shrink-0 overflow-hidden rounded-full bg-white/15 [&>img]:size-full [&>img]:object-cover">
                                            <Portrait src={rank.athlete.headshot ?? headshotUrl(rank.athlete.id)} size={36} />
                                        </span>
                                        <Link href={pick(rank.athlete.id)} className="min-w-0 flex-1 truncate font-display font-bold text-white after:absolute after:inset-0 hover:text-ball hover:underline">
                                            {rank.athlete.displayName}
                                        </Link>
                                        <span className="text-[11px] text-white/70">{countryName(rank.athlete.flagAltText)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {others.length > 0 && (
                        <div className="flex flex-col gap-2">
                            <h3 className="font-display font-bold">Autres joueurs</h3>
                            <ul>
                                {others.map((player) => (
                                    <li key={player.id} className="relative flex items-center gap-3 py-2">
                                        {player.flag ? (
                                            <Image src={player.flag.href} alt="" width={24} height={15} className="h-3.75 w-6 object-cover" />
                                        ) : (
                                            <span className="w-6" />
                                        )}
                                        <Link href={pick(player.id)} className="min-w-0 flex-1 truncate font-display font-bold text-white after:absolute after:inset-0 hover:text-ball hover:underline">
                                            {player.displayName}
                                        </Link>
                                        <span className="text-[11px] text-white/70">Hors top 150</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {empty && <p className="text-center font-display font-bold text-white">Balle out ! Aucun joueur trouvé. Essayez un autre nom.</p>}
                </div>
            )}
            <p className="text-[12px] text-white/70">Recherche dans tous les joueurs du circuit {tour.toUpperCase()}, même hors top 150.</p>
        </section>
    );
}
