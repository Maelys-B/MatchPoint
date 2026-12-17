import Form from "next/form";
import { Search } from "lucide-react";
import type { Tour } from "@/lib/espn";

export default function PlayerSearch({ id, tour, query }: { id: string; tour: Tour; query?: string }) {
    return (
        <Form action={`/joueurs/${id}`} scroll={false} role="search" className="flex flex-col gap-3">
            <input type="hidden" name="circuit" value={tour} />
            <label htmlFor="player-search" className="text-[11px] text-brand-deep uppercase">
                Changer de joueur
            </label>
            <div className="relative">
                <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-brand-deep" />
                <input
                    id="player-search"
                    type="search"
                    name="q"
                    defaultValue={query}
                    placeholder="Rechercher un joueur par nom…"
                    autoComplete="off"
                    className="h-14 w-full rounded-xl bg-white pr-5 pl-13 text-[15px] text-ink placeholder:text-muted"
                />
            </div>
        </Form>
    );
}
