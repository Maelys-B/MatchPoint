import Form from "next/form";
import type { Tour } from "@/lib/espn";
import CountrySelect from "@/components/CountrySelect";

export default function RankingFilters({
    tour,
    query,
    country,
    countries,
}: {
    tour: Tour;
    query?: string;
    country?: string;
    countries: string[];
}) {
    return (
        <div className="flex flex-col gap-3 md:flex-row">
            <Form action="/classement" scroll={false} role="search" className="flex-1">
                <input type="hidden" name="circuit" value={tour} />
                <label htmlFor="player-search" className="sr-only">
                    Rechercher un joueur
                </label>
                <input
                    id="player-search"
                    type="search"
                    name="q"
                    defaultValue={query}
                    placeholder="Rechercher un joueur…"
                    autoComplete="off"
                    className="h-13 w-full rounded-full bg-white px-5 text-[15px] text-ink placeholder:text-muted"
                />
            </Form>

            <Form action="/classement" scroll={false} className="flex">
                <input type="hidden" name="circuit" value={tour} />
                <CountrySelect key={`${tour}-${country}`} countries={countries} selectedCountry={country} />
                <noscript>
                    <button type="submit">Filtrer</button>
                </noscript>
            </Form>
        </div>
    );
}
