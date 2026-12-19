import { SKIP, playMystery } from "@/app/mystere/_lib/mystery";

export async function POST(request: Request) {
    const body = (await request.json().catch(() => null)) as { guesses?: unknown } | null;
    const guesses = Array.isArray(body?.guesses) ? body.guesses.filter((id): id is string => typeof id === "string" && (id === SKIP || /^\d+$/.test(id))) : [];

    const state = await playMystery(guesses).catch(() => null);
    if (!state) {
        return Response.json({ error: "Défi indisponible" }, { status: 502 });
    }
    return Response.json(state, { headers: { "Cache-Control": "no-store" } });
}
