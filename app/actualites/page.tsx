import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getNews, type Tour } from "@/lib/espn";
import Loading from "@/components/Loading";
import { FILTERS, mergeNews, newsHref, toFilter } from "./_lib/news";
import FeaturedArticle from "./_components/FeaturedArticle";
import ArticleCard from "./_components/ArticleCard";

type SearchParams = PageProps<"/actualites">["searchParams"];

export default function NewsPage({ searchParams }: PageProps<"/actualites">) {
    return (
        <section className="page-container flex flex-col gap-10 pt-6 pb-16 md:gap-16 md:pt-10 md:pb-24">
            <Suspense fallback={<Loading />}>
                <News searchParams={searchParams} />
            </Suspense>
        </section>
    );
}

function Message({ title, text, href }: { title: string; text: string; href?: string }) {
    return (
        <div role="status" className="flex flex-col items-start gap-3 rounded-2xl bg-white p-6 md:p-8">
            <h2 className="font-display text-2xl font-bold text-ink">{title}</h2>
            <p className="text-[13px] text-muted md:text-sm">{text}</p>
            {href && (
                <Link
                    href={href}
                    className="mt-2 flex min-h-11 items-center rounded-full bg-brand-deep px-5 text-[13px] text-white transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                    Réessayer
                </Link>
            )}
        </div>
    );
}

async function News({ searchParams }: { searchParams: SearchParams }) {
    await connection();
    const search = await searchParams;
    const filter = toFilter(search.circuit);
    const tours: Tour[] = filter === "tout" ? ["atp", "wta"] : [filter];

    const responses = await Promise.all(tours.map((tour) => getNews(tour).catch(() => null)));
    const feeds = tours.flatMap((tour, index) => {
        const news = responses[index];
        return news ? [{ tour, news }] : [];
    });
    const items = mergeNews(feeds);
    const [featured, ...others] = items;

    return (
        <>
            <header className="flex flex-col gap-6 md:gap-8">
                <div className="flex flex-col gap-4">
                    <p className="text-[11px] text-muted uppercase">Le magazine</p>
                    <h1 className="font-display text-[44px] leading-[1.05] font-bold text-ink md:text-[64px]">
                        Au-delà
                        <br />
                        du score.
                    </h1>
                    <p className="text-[13px] text-muted md:text-sm">Des chiffres aux histoires qui font le tennis.</p>
                </div>
                <nav aria-label="Circuit">
                    <ul className="flex flex-wrap gap-2">
                        {FILTERS.map((tab) => (
                            <li key={tab.filter}>
                                <Link
                                    href={newsHref(tab.filter)}
                                    aria-current={tab.filter === filter ? "page" : undefined}
                                    className="flex min-h-11 items-center rounded-full bg-white px-4 text-xs text-ink transition-colors hover:text-brand-deep aria-[current=page]:bg-brand-deep aria-[current=page]:text-white"
                                >
                                    {tab.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </header>

            {feeds.length === 0 ? (
                <Message title="Les actualités sont indisponibles" text="ESPN n'a pas répondu. Réessayez dans quelques instants." href={newsHref(filter)} />
            ) : !featured ? (
                <Message title="Aucun article pour le moment" text="ESPN n'a publié aucune actualité sur ce circuit ces derniers jours." />
            ) : (
                <>
                    <FeaturedArticle item={featured} />

                    {others.length > 0 && (
                        <section aria-labelledby="latest-title" className="flex flex-col gap-6 md:gap-8">
                            <h2 id="latest-title" className="font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[40px]">
                                Les derniers regards
                            </h2>
                            <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
                                {others.map((item) => (
                                    <ArticleCard key={item.id} item={item} />
                                ))}
                            </div>
                        </section>
                    )}

                    <p className="-mt-4 text-[11px] text-muted md:-mt-8">Articles ESPN, présentés en anglais (EN).</p>
                </>
            )}
        </>
    );
}
