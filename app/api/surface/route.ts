import type { NextRequest } from "next/server";
import { getSurfaceSplits } from "@/lib/acesapi";
import { toTour } from "@/lib/params";

const FIRST_SEASON = 2007;

export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams;
    const tour = toTour(params.get("circuit") ?? undefined);
    const id = params.get("id") ?? "";
    const season = Number(params.get("season"));
    const lastSeason = new Date().getFullYear() + 1;

    if (!/^\d+$/.test(id) || !Number.isInteger(season) || season < FIRST_SEASON || season > lastSeason) {
        return Response.json({ error: "Paramètres invalides" }, { status: 400 });
    }

    try {
        const splits = await getSurfaceSplits(tour, id, season);
        return Response.json(splits);
    } catch {
        return Response.json({ error: "Données indisponibles" }, { status: 502 });
    }
}
