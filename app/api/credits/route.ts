import { getCredits } from "@/lib/acesapi";

export async function POST() {
    const result = await getCredits();
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
}
