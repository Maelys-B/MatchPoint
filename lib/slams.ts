import { cacheLife } from "next/cache";
import { getEvent } from "./espn";

export type Slam = {
  id: string;
  name: string;
  withArticle: string;
  city: string;
  tagline: string;
};

export type SlamDates = Slam & {
  start: string;
  end: string;
};

export const SLAMS: Slam[] = [
  {
    id: "154",
    name: "Open d'Australie",
    withArticle: "l'Open d'Australie",
    city: "Melbourne",
    tagline: "Le premier grand rendez-vous. La saison commence ici.",
  },
  {
    id: "172",
    name: "Roland-Garros",
    withArticle: "Roland-Garros",
    city: "Paris",
    tagline: "La terre battue de la porte d'Auteuil. Le défi le plus physique de l'année.",
  },
  {
    id: "188",
    name: "Wimbledon",
    withArticle: "Wimbledon",
    city: "Londres",
    tagline: "Le gazon, le blanc et la tradition. Le plus ancien des tournois.",
  },
  {
    id: "189",
    name: "US Open",
    withArticle: "l'US Open",
    city: "New York",
    tagline: "Les nuits de Flushing Meadows. Le dernier grand rendez-vous de la saison.",
  },
];

export function findSlam(eventId: string) {
  const index = SLAMS.findIndex((slam) => eventId.startsWith(`${slam.id}-`));
  return index === -1 ? undefined : { ...SLAMS[index], number: index + 1 };
}

export function toDayKey(date: Date | string, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(date));
}

export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export async function getNextSlam(today: string): Promise<SlamDates | null> {
  "use cache";
  cacheLife("days");

  const year = Number(today.slice(0, 4));

  for (const season of [year, year + 1]) {
    for (const slam of SLAMS) {
      const event = await getEvent("atp", `${slam.id}-${season}`).catch(() => null);
      if (!event?.date || !event.endDate) {
        continue;
      }
      const end = toDayKey(event.endDate, "America/New_York");
      if (end >= today) {
        return {
          ...slam,
          start: toDayKey(event.date, "America/New_York"),
          end,
        };
      }
    }
  }
  return null;
}
