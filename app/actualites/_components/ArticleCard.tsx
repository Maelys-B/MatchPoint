import { ArrowUpRight } from "lucide-react";
import { formatDate, tourLabel, type NewsItem } from "../_lib/news";
import NewsImage from "./NewsImage";

export default function ArticleCard({ item }: { item: NewsItem }) {
    return (
        <article className="group relative flex flex-col gap-3">
            <NewsImage item={item} sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="aspect-16/9" />
            <p className="mt-1 text-[10px] text-muted uppercase">
                {tourLabel(item)} · <time dateTime={item.published}>{formatDate(item.published)}</time> · EN
            </p>
            <h3 lang="en" className="font-display text-2xl leading-tight font-bold text-ink lg:text-[28px]">
                <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="after:absolute after:inset-0 after:rounded-2xl group-hover:text-brand-deep group-hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-brand"
                >
                    {item.title}
                    <span className="sr-only"> (en anglais, nouvel onglet)</span>
                </a>
            </h3>
            <p aria-hidden="true" className="flex items-center gap-1 text-[11px] text-muted group-hover:text-brand-deep">
                {item.video ? "Voir la vidéo" : "Lire l'article"}
                <ArrowUpRight className="size-3" />
            </p>
        </article>
    );
}
