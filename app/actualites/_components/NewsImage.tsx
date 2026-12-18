import Image from "next/image";
import type { NewsItem } from "../_lib/news";

type NewsImageProps = {
    item: NewsItem;
    sizes: string;
    eager?: boolean;
    className?: string;
};

export default function NewsImage({ item, sizes, eager = false, className = "" }: NewsImageProps) {
    return (
        <span className={`relative block overflow-hidden rounded-2xl bg-brand ${className}`}>
            {item.image && (
                <Image
                    src={item.image.url}
                    alt={item.image.alt}
                    fill
                    sizes={sizes}
                    loading={eager ? "eager" : "lazy"}
                    fetchPriority={eager ? "high" : undefined}
                    className="object-cover"
                />
            )}
        </span>
    );
}
