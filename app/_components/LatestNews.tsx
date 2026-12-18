import Image from "next/image";
import Link from "next/link";
import { getNews } from "@/lib/espn";
import { TOURS } from "../_lib/home";

const NEWS_COUNT = 3;

export default async function LatestNews() {
    const feeds = await Promise.all(
        TOURS.map(async (tour) => ({ tour, articles: (await getNews(tour).catch(() => null))?.articles ?? [] })),
    );
    const articles = feeds
        .flatMap(({ tour, articles }) => articles.map((article) => ({ tour, article })))
        .filter(({ article }, index, all) => all.findIndex((other) => other.article.id === article.id) === index)
        .toSorted((a, b) => b.article.published.localeCompare(a.article.published))
        .slice(0, NEWS_COUNT);

    return (
        <section aria-labelledby="news-title" className="flex flex-col gap-6">
            <div className="flex items-baseline justify-between gap-4">
                <h2 id="news-title" className="font-display text-2xl font-bold text-ink md:text-[32px]">
                    À la une
                </h2>
                <Link
                    href="/actualites"
                    className="flex min-h-11 items-center text-[11px] text-muted uppercase hover:text-brand-deep hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                >
                    Toutes les actus
                    <span aria-hidden="true">&nbsp;↗</span>
                </Link>
            </div>
            {articles.length > 0 ? (
                <ul className="grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
                    {articles.map(({ tour, article }) => {
                        const image = article.images[0];
                        const published = new Date(article.published).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                        });

                        return (
                            <li key={article.id} className="relative flex flex-col gap-3 rounded-3xl bg-white p-3 md:p-4">
                                {image && (
                                    <Image
                                        src={image.url}
                                        alt=""
                                        width={image.width}
                                        height={image.height}
                                        sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                                        className="aspect-3/2 w-full rounded-2xl object-cover"
                                    />
                                )}
                                <p className="flex items-center gap-2 text-[11px] text-muted uppercase">
                                    {tour.toUpperCase()} · {published}
                                    <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-brand-deep">
                                        <abbr title="Article en anglais">EN</abbr>
                                    </span>
                                </p>
                                <h3 lang="en" className="font-display text-lg leading-tight font-bold text-ink md:text-xl">
                                    {article.headline}
                                </h3>
                                <a
                                    href={article.links.web.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-auto flex min-h-11 items-center text-xs text-muted after:absolute after:inset-0 after:content-[''] hover:text-brand-deep hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                                >
                                    Lire sur ESPN<span className="sr-only"> (nouvel onglet, en anglais)</span>
                                    <span aria-hidden="true">&nbsp;↗</span>
                                </a>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="rounded-3xl bg-white p-6 text-sm text-muted">Aucune actualité pour le moment.</p>
            )}
        </section>
    );
}
