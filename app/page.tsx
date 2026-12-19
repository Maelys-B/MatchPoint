import { Suspense } from "react";
import Loading from "@/components/Loading";
import Hero from "./_components/Hero";
import Featured from "./_components/Featured";
import TopRankings from "./_components/TopRankings";
import LatestNews from "./_components/LatestNews";
import MysteryTeaser from "./_components/MysteryTeaser";

export default function Home() {
    return (
        <div className="page-container flex flex-col gap-16 pt-6 pb-16 md:pt-10 md:pb-24">
            <Suspense fallback={<Loading />}>
                <Hero />
            </Suspense>
            <MysteryTeaser />
            <Suspense fallback={<Loading />}>
                <Featured />
            </Suspense>
            <Suspense fallback={<Loading />}>
                <TopRankings />
            </Suspense>
            <Suspense fallback={<Loading />}>
                <LatestNews />
            </Suspense>
        </div>
    );
}
