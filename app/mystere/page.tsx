import { Suspense } from "react";
import Loading from "@/components/Loading";
import { getCandidates } from "./_lib/mystery";
import MysteryGame from "./_components/MysteryGame";

export default function MysteryPage() {
    return (
        <section className="page-container pt-6 pb-16 md:pt-10 md:pb-24">
            <Suspense fallback={<Loading />}>
                <Game />
            </Suspense>
        </section>
    );
}

async function Game() {
    const candidates = await getCandidates();
    const list = candidates.map(({ id, name, tour, country }) => ({ id, name, tour, country }));
    return <MysteryGame candidates={list} />;
}
