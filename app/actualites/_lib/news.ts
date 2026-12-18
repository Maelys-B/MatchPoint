import type { Tour } from "@/lib/espn";
import type { ParamValue } from "@/lib/params";
import type { EspnArticle, EspnNewsResponse } from "@/lib/types/espn";

export type NewsFilter = Tour | "tout";

export type NewsItem = {
    id: number;
    title: string;
    summary: string;
    href: string;
    image?: { url: string; alt: string };
    published: string;
    tours: Tour[];
    video: boolean;
};

export const FILTERS: { filter: NewsFilter; label: string }[] = [
    { filter: "tout", label: "Tout" },
    { filter: "atp", label: "ATP" },
    { filter: "wta", label: "WTA" },
];

const dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric", timeZone: "Europe/Paris" });

export function toFilter(value: ParamValue): NewsFilter {
    const filter = Array.isArray(value) ? value[0] : value;
    return filter === "atp" || filter === "wta" ? filter : "tout";
}

export function newsHref(filter: NewsFilter) {
    return filter === "tout" ? "/actualites" : `/actualites?circuit=${filter}`;
}

export function formatDate(date: string) {
    return dateFormat.format(new Date(date));
}

function toItem(article: EspnArticle, tour: Tour): NewsItem {
    const image = article.images[0];
    return {
        id: article.id,
        title: article.headline,
        summary: article.description,
        href: article.links.web.href,
        image: image && { url: image.url, alt: image.name },
        published: article.published,
        tours: [tour],
        video: article.type === "Media",
    };
}

export function mergeNews(feeds: { tour: Tour; news: EspnNewsResponse }[]) {
    const items = new Map<number, NewsItem>();
    for (const { tour, news } of feeds) {
        for (const article of news.articles) {
            const known = items.get(article.id);
            if (known) {
                known.tours.push(tour);
            } else {
                items.set(article.id, toItem(article, tour));
            }
        }
    }
    return [...items.values()].sort((a, b) => b.published.localeCompare(a.published));
}

export function tourLabel(item: NewsItem) {
    return item.tours.map((tour) => tour.toUpperCase()).join(" / ");
}
