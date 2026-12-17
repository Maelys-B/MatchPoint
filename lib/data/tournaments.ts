import type { Tour } from "@/lib/espn";

export type Surface = "hard" | "clay" | "grass";

export const SURFACE_LABELS: Record<Surface, string> = {
  hard: "Dur",
  clay: "Terre battue",
  grass: "Gazon",
};

const CLAY = [
  "roland garros",
  "french open",
  "monte carlo",
  "monte-carlo",
  "madrid",
  "internazionali",
  "italian open",
  "rome",
  "barcelona",
  "hamburg",
  "munich",
  "bmw open",
  "geneva",
  "lyon",
  "estoril",
  "bastad",
  "båstad",
  "nordea",
  "gstaad",
  "kitzbuhel",
  "kitzbühel",
  "umag",
  "croatia open",
  "houston",
  "clay court",
  "marrakech",
  "hassan",
  "buenos aires",
  "argentina open",
  "rio open",
  "chile open",
  "santiago",
  "bucharest",
  "tiriac",
  "charleston",
  "rabat",
  "strasbourg",
  "palermo",
  "prague",
  "iasi",
  "bogota",
  "parma",
  "budapest",
  "portoroz",
];

const GRASS = [
  "wimbledon",
  "queen's",
  "queens",
  "halle open",
  "terra wortmann",
  "hertogenbosch",
  "libema",
  "eastbourne",
  "mallorca",
  "berlin",
  "bad homburg",
  "nottingham",
  "birmingham",
  "newport",
];

export function tournamentSurface(name: string, tour: Tour): Surface {
  const normalized = name.toLowerCase();

  if (normalized.includes("stuttgart")) {
    return tour === "wta" ? "clay" : "grass";
  }
  if (CLAY.some((keyword) => normalized.includes(keyword))) {
    return "clay";
  }
  if (GRASS.some((keyword) => normalized.includes(keyword))) {
    return "grass";
  }
  return "hard";
}
