import { ArrowUpRight } from "lucide-react";
import { formatDate, tourLabel, type NewsItem } from "../_lib/news";
import NewsImage from "./NewsImage";

export default function FeaturedArticle({ item }: { item: NewsItem }) {
    return (
        <article aria-labelledby="featured-title" className="grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-start md:gap-10 lg:gap-12">
            <NewsImage item={item} sizes="(min-width: 768px) 58vw, 100vw" eager className="aspect-3/2 md:aspect-7/4" />
            <div className="flex flex-col gap-4">
                <p className="text-[10px] text-muted uppercase">{tourLabel(item)} · EN</p>
                <h2 id="featured-title" lang="en" className="font-display text-[32px] leading-[1.1] font-bold text-ink md:text-[40px] lg:text-5xl">
                    {item.title}
                </h2>
                <p lang="en" className="text-[13px] text-muted md:text-sm">
                    {item.summary}
                </p>
                <p className="text-[10px] text-muted uppercase">
                    <time dateTime={item.published}>{formatDate(item.published)}</time> · EN
                </p>
                <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 flex min-h-11 w-fit items-center gap-3 rounded-full bg-brand-deep px-5 text-[13px] text-white transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:min-w-40"
                >
                    {item.video ? "Voir la vidéo" : "Lire l'article"}
                    <span className="sr-only"> (en anglais, nouvel onglet)</span>
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </a>
            </div>
        </article>
    );
}
