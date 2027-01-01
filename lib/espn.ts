import { cacheLife } from "next/cache";
import { USE_MOCKS, readMock } from "./mocks";
import type { EspnCoreAthleteResponse, EspnCoreRankingResponse, EspnRank, EspnRefsResponse, EspnRankingsResponse, EspnScoreboardResponse, EspnNewsResponse, EspnSearchResponse, EspnAthleteResponse, EspnAthleteStatsResponse, EspnEventsResponse, EspnEventLogResponse, EspnEventResponse, EspnCompetition, EspnCompetitor, EspnScoreboardEvent } from "./types/espn";

const ESPN_BASE = "https://site.api.espn.com/apis/site/v2/sports/tennis";
const ESPN_CORE_BASE = "https://sports.core.api.espn.com/v2/sports/tennis/leagues";
const ESPN_ATHLETES = "https://sports.core.api.espn.com/v2/sports/tennis/athletes";
const ESPN_BRACKET = "https://www.espn.com/tennis/bracket/_";
const ESPN_SEARCH = "https://site.web.api.espn.com/apis/common/v3/search";

export type Tour = "atp" | "wta";

export function headshotUrl(playerId: string) {
  return `https://a.espncdn.com/i/headshots/tennis/players/full/${playerId}.png`;
}

async function fetchEspn<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`ESPN a répondu ${response.status} pour ${url}`);
  }
  return (await response.json()) as T;
}

const ATHLETES_BATCH = 25;

async function fetchRankedAthlete(rank: EspnCoreRankingResponse["ranks"][number]): Promise<EspnRank | null> {
  const id = rank.athlete.$ref.match(/athletes\/(\d+)/)?.[1];
  const athlete = id ? await fetchEspn<EspnCoreAthleteResponse>(`${ESPN_ATHLETES}/${id}`).catch(() => null) : null;
  if (!athlete) {
    return null;
  }
  return {
    current: rank.current,
    previous: rank.previous,
    points: rank.points,
    trend: rank.trend,
    athlete: {
      id: athlete.id,
      firstName: athlete.firstName,
      lastName: athlete.lastName,
      displayName: athlete.displayName,
      shortname: athlete.shortName,
      flag: athlete.flag?.href ?? "",
      flagAltText: athlete.flag?.alt ?? "",
      headshot: athlete.headshot?.href,
      age: athlete.age ?? 0,
      citizenshipCountry: athlete.citizenshipCountry?.abbreviation ?? "",
    },
  };
}

// Dernier classement publié, reconstitué joueur par joueur : utilisé quand ESPN renvoie un classement vide (début d'année).
async function fetchLastRankings(tour: Tour): Promise<EspnRankingsResponse> {
  const list = await fetchEspn<EspnRefsResponse>(`${ESPN_CORE_BASE}/${tour}/rankings`);
  const ref = list.items[0]?.$ref;
  if (!ref) {
    throw new Error(`Aucun classement ${tour} disponible`);
  }
  const ranking = await fetchEspn<EspnCoreRankingResponse>(ref.replace("http://", "https://"));

  const ranks: EspnRank[] = [];
  for (let start = 0; start < ranking.ranks.length; start += ATHLETES_BATCH) {
    const batch = await Promise.all(ranking.ranks.slice(start, start + ATHLETES_BATCH).map(fetchRankedAthlete));
    ranks.push(...batch.filter((rank) => rank !== null));
  }
  if (ranks.length === 0) {
    throw new Error(`Aucun classement ${tour} disponible`);
  }
  return { rankings: [{ name: tour.toUpperCase(), update: ranking.lastUpdated, ranks }] };
}

export async function getRankings(tour: Tour): Promise<EspnRankingsResponse> {
  "use cache";

  if (USE_MOCKS) {
    cacheLife("days");
    return readMock<EspnRankingsResponse>(`espn-rankings-${tour}.json`);
  }
  const current = await fetchEspn<EspnRankingsResponse>(`${ESPN_BASE}/${tour}/rankings`).catch(() => null);
  if (current?.rankings?.[0]?.ranks?.length) {
    cacheLife("days");
    return current;
  }
  cacheLife("hours");
  return fetchLastRankings(tour);
}

export async function getScoreboard(tour: Tour): Promise<EspnScoreboardResponse> {
  "use cache";
  cacheLife("minutes");

  if (USE_MOCKS) {
    return readMock<EspnScoreboardResponse>(`espn-scoreboard-${tour}.json`);
  }
  return fetchEspn<EspnScoreboardResponse>(`${ESPN_BASE}/${tour}/scoreboard`);
}

export async function getNews(tour: Tour): Promise<EspnNewsResponse> {
  "use cache";
  cacheLife("hours");

  if (USE_MOCKS) {
    return readMock<EspnNewsResponse>(`espn-news-${tour}.json`);
  }
  return fetchEspn<EspnNewsResponse>(`${ESPN_BASE}/${tour}/news`);
}

export async function getEvents(tour: Tour, year: number): Promise<EspnEventsResponse> {
  "use cache";
  cacheLife("days");

  if (USE_MOCKS) {
    return readMock<EspnEventsResponse>(`espn-events-${year}.json`);
  }
  return fetchEspn<EspnEventsResponse>(`${ESPN_CORE_BASE}/${tour}/events?dates=${year}&limit=100`);
}

export async function getAthlete(tour: Tour, id: string): Promise<EspnAthleteResponse> {
  "use cache";
  cacheLife("days");

  if (USE_MOCKS) {
    return readMock<EspnAthleteResponse>(`espn-athlete.json`);
  }
  return fetchEspn<EspnAthleteResponse>(`${ESPN_CORE_BASE}/${tour}/athletes/${id}`);
}

export async function getAthleteStats(tour: Tour, id: string, year: number): Promise<EspnAthleteStatsResponse> {
  "use cache";
  cacheLife("days");

  if (USE_MOCKS) {
    return readMock<EspnAthleteStatsResponse>(`espn-athlete-stats.json`);
  }
  return fetchEspn<EspnAthleteStatsResponse>(`${ESPN_CORE_BASE}/${tour}/seasons/${year}/types/2/athletes/${id}/statistics`);
}

export async function searchPlayers(query: string): Promise<EspnSearchResponse> {
  "use cache";
  cacheLife("hours");

  if (USE_MOCKS) {
    const mock = await readMock<EspnSearchResponse>(`espn-search.json`);
    const items = mock.items.filter((player) => player.displayName.toLowerCase().includes(query.toLowerCase()));
    return { ...mock, items };
  }
  return fetchEspn<EspnSearchResponse>(`${ESPN_SEARCH}?query=${encodeURIComponent(query)}&limit=10&type=player&sport=tennis`);
}

export async function getEventLog(tour: Tour, id: string, season: number): Promise<EspnEventLogResponse> {
  "use cache";
  cacheLife("days");

  if (USE_MOCKS) {
    return readMock<EspnEventLogResponse>(`espn-eventlog.json`);
  }
  return fetchEspn<EspnEventLogResponse>(`${ESPN_CORE_BASE}/${tour}/seasons/${season}/athletes/${id}/eventlog?limit=200`);
}

export async function getEvent(tour: Tour, eventId: string): Promise<EspnEventResponse> {
  "use cache";
  cacheLife("days");

  if (USE_MOCKS) {
    return readMock<EspnEventResponse>(`espn-event-${eventId}.json`);
  }
  return fetchEspn<EspnEventResponse>(`${ESPN_CORE_BASE}/${tour}/events/${eventId}`);
}

export type CalendarPlayer = {
  id: string;
  name: string;
};

export type CalendarTournament = {
  id: string;
  name: string;
  start: string;
  end: string;
  major: boolean;
  city?: string;
  tour: Tour;
  winner?: CalendarPlayer;
  finalist?: CalendarPlayer;
};

function toCalendarPlayer(competitor?: EspnCompetitor): CalendarPlayer | undefined {
  const name = competitor?.athlete?.displayName;
  return competitor && name ? { id: competitor.id, name } : undefined;
}

function toCity(venue?: string) {
  const parts = venue?.split(",").map((part) => part.trim()).filter(Boolean) ?? [];
  return parts.length > 2 ? parts.at(-2) : parts[0];
}

function toCalendarTournament(tour: Tour, event: EspnScoreboardEvent): CalendarTournament {
  const singles = tour === "atp" ? "mens-singles" : "womens-singles";
  const final = event.groupings
    ?.find((group) => group.grouping.slug === singles)
    ?.competitions.find((competition) => competition.round?.displayName === "Final");
  const winner = final?.competitors.find((competitor) => competitor.winner === true);
  const finalist = winner && final?.competitors.find((competitor) => competitor.id !== winner.id);

  return {
    id: event.id,
    name: event.name,
    start: event.date,
    end: event.endDate,
    major: event.major === true,
    city: toCity(event.venue?.displayName),
    tour,
    winner: toCalendarPlayer(winner),
    finalist: toCalendarPlayer(finalist),
  };
}

export async function getCalendar(tour: Tour, year: number): Promise<CalendarTournament[]> {
  "use cache";
  cacheLife("days");

  if (USE_MOCKS) {
    const scoreboard = await readMock<EspnScoreboardResponse>(`espn-calendar-${tour}-${year}.json`);
    return scoreboard.events.map((event) => toCalendarTournament(tour, event));
  }

  const halves = [`${year}0101-${year}0630`, `${year}0701-${year}1231`];
  const scoreboards = await Promise.all(
    halves.map((range) => fetchEspn<EspnScoreboardResponse>(`${ESPN_BASE}/${tour}/scoreboard?dates=${range}`)),
  );
  const events = new Map(scoreboards.flatMap((scoreboard) => scoreboard.events).map((event) => [event.id, event]));

  return [...events.values()].map((event) => toCalendarTournament(tour, event));
}

export async function getScoreboardRange(tour: Tour, start: string, end: string): Promise<EspnScoreboardResponse> {
  "use cache";
  cacheLife("days");

  if (USE_MOCKS) {
    return readMock<EspnScoreboardResponse>(`espn-scoreboard-${start}-${end}.json`);
  }
  return fetchEspn<EspnScoreboardResponse>(`${ESPN_BASE}/${tour}/scoreboard?dates=${start}-${end}`);
}

export type DrawPlayer = {
  id: string;
  name: string;
  fullName: string;
  country?: string;
  winner: boolean;
  sets: number[];
  serving: boolean;
  points?: string;
};

export type DrawMatch = {
  id: string;
  date: string;
  timeValid: boolean;
  state: "pre" | "in" | "post";
  completed: boolean;
  roundId: number;
  round: string;
  court?: string;
  note?: string;
  players: (DrawPlayer | null)[];
};

function toDrawPlayer(competitor?: EspnCompetitor): DrawPlayer | null {
  const name = competitor?.athlete?.displayName;
  if (!competitor || !name || competitor.id.startsWith("-") || name === "TBD") {
    return null;
  }
  return {
    id: competitor.id,
    name: competitor.athlete.shortName ?? name,
    fullName: name,
    country: competitor.athlete.flag?.alt,
    winner: competitor.winner === true,
    sets: competitor.linescores?.map((set) => set.value) ?? [],
    serving: competitor.possession === true,
    points: competitor.score || undefined,
  };
}

function toDrawMatch(competition: EspnCompetition): DrawMatch {
  const competitors = competition.competitors.toSorted((a, b) => a.order - b.order);

  return {
    id: competition.id,
    date: competition.date,
    timeValid: competition.timeValid === true,
    state: competition.status.type.state,
    completed: competition.status.type.completed,
    roundId: Number(competition.round?.id ?? 0),
    round: competition.round?.displayName ?? "",
    court: competition.venue?.court || undefined,
    note: competition.notes?.map((note) => note.text).join(" ") || undefined,
    players: [toDrawPlayer(competitors[0]), toDrawPlayer(competitors[1])],
  };
}

// Place d'un match dans le tirage officiel : round croissant jusqu'à la finale, position à partir de 1.
export type DrawPosition = {
  round: number;
  position: number;
  matchId?: string;
  players: string[];
};

function parsePositions(html: string): DrawPosition[] {
  const slam = [...html.matchAll(/"bracketLocation":(\d+),"matchupId":"(\d+)","roundId":(\d+)/g)];
  if (slam.length > 0) {
    return slam.map(([, position, matchId, round]) => ({ round: Number(round), position: Number(position), matchId, players: [] }));
  }
  const games = html.matchAll(/class="game round-(-?\d+)[^"]*" data-draw-order="(\d+)"([\s\S]*?)(?=class="game round-|$)/g);
  return [...games].map(([, round, position, content]) => ({
    round: Number(round),
    position: Number(position),
    players: [...content.matchAll(/\/player\/_\/id\/(\d+)/g)].map((match) => match[1]),
  }));
}

// L'API d'ESPN ne dit pas quel match mène à quel autre : la place dans le tirage n'existe que sur la page web du tableau.
export async function getDrawPositions(tour: Tour, eventId: string): Promise<DrawPosition[]> {
  "use cache";
  cacheLife("hours");

  if (USE_MOCKS) {
    return [];
  }
  const [tournamentId, year] = eventId.split("-");
  const url = `${ESPN_BRACKET}/year/${year}/tournamentId/${tournamentId}/type/${tour === "atp" ? 1 : 2}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`ESPN a répondu ${response.status} pour ${url}`);
  }
  return parsePositions(await response.text());
}

function toEspnDay(date: string) {
  return date.slice(0, 10).replaceAll("-", "");
}

export async function getDraw(tour: Tour, eventId: string, start: string, end: string): Promise<DrawMatch[]> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 30, expire: 3600 });

  const scoreboard = USE_MOCKS
    ? await readMock<EspnScoreboardResponse>(`espn-draw-${tour}-${eventId}.json`)
    : await fetchEspn<EspnScoreboardResponse>(`${ESPN_BASE}/${tour}/scoreboard?dates=${toEspnDay(start)}-${toEspnDay(end)}`);

  const singles = tour === "atp" ? "mens-singles" : "womens-singles";
  const event = scoreboard.events.find((candidate) => candidate.id === eventId);
  const competitions = event?.groupings?.find((group) => group.grouping.slug === singles)?.competitions ?? [];

  return competitions.map(toDrawMatch);
}
