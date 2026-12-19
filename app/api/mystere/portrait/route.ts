import { findMystery, getCandidates, todayKey } from "@/app/mystere/_lib/mystery";

export async function GET() {
    const date = todayKey();
    const mystery = (await findMystery(await getCandidates(), date))?.mystery;
    if (!mystery?.headshot) {
        return new Response(null, { status: 404 });
    }

    const image = await fetch(mystery.headshot).catch(() => null);
    if (!image?.ok) {
        return new Response(null, { status: 404 });
    }
    return new Response(await image.arrayBuffer(), {
        headers: { "Content-Type": image.headers.get("Content-Type") ?? "image/png", "Cache-Control": "no-store" },
    });
}
