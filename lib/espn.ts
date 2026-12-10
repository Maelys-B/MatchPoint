import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import type { EspnRankingsResponse } from "./types/espn";

const ESPN_BASE = "https://site.api.espn.com/apis/site/v2/sports/tennis";
const USE_MOCKS = process.env.USE_MOCKS === "true";

export type Tour = "atp" | "wta";

async function readMock<T>(fileName: string): Promise<T> {
  const filePath = path.join(process.cwd(), "data", "mocks", fileName);
  const content = await readFile(filePath, "utf8");
  return JSON.parse(content) as T;
}

async function fetchEspn<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`ESPN a répondu ${response.status} pour ${url}`);
  }
  return (await response.json()) as T;
}

export async function getRankings(tour: Tour): Promise<EspnRankingsResponse> {
  "use cache";
  cacheLife("days");

  if (USE_MOCKS) {
    return readMock<EspnRankingsResponse>(`espn-rankings-${tour}.json`);
  }
  return fetchEspn<EspnRankingsResponse>(`${ESPN_BASE}/${tour}/rankings`);
}
