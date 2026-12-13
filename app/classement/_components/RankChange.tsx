export default function RankChange({ places }: { places: number }) {
    if (places === 0) {
        return (
            <span className="text-muted">
                <span aria-hidden="true">–</span>
                <span className="sr-only">stable</span>
            </span>
        );
    }

    const isUp = places > 0;
    const count = Math.abs(places);

    return (
        <span className={`font-bold ${isUp ? "text-grass" : "text-red-600"}`}>
            <span aria-hidden="true">
                {isUp ? "▲" : "▼"}
                {count}
            </span>
            <span className="sr-only">
                {isUp ? "gagne" : "perd"} {count} {count > 1 ? "places" : "place"}
            </span>
        </span>
    );
}
