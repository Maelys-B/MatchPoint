import Form from "next/form";
import type { Tour } from "@/lib/espn";

export default function PlayerSearch({ id, tour, query }: { id: string; tour: Tour; query?: string }) {
    return (
        <Form action={`/joueurs/${id}`} scroll={false} role="search" className="flex flex-col gap-2">
            <input type="hidden" name="circuit" value={tour} />
            <label htmlFor="player-search" className="text-[11px] text-muted uppercase">
                Changer de joueur
            </label>
            <input
                id="player-search"
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Rechercher un joueur par nom…"
                autoComplete="off"
                aria-describedby="player-search-hint"
                className="h-13 w-full rounded-full bg-white px-5 text-[15px] text-ink placeholder:text-muted"
            />
            <p id="player-search-hint" className="text-[11px] text-muted">
                ATP et WTA · Tous les joueurs, y compris hors top 150
            </p>
        </Form>
    );
}
