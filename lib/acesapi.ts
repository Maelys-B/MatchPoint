import { cacheLife } from "next/cache";
import { USE_MOCKS, readMock } from "./mocks";
import type { Tour } from "./espn";
import type { AcesSurfaceSplitsResponse } from "./types/acesapi";

const ACES_BASE = "https://mcp.acesapi.com/v1";

async function postAces<T>(tool: string, body: Record<string, unknown>): Promise<T> {
  const key = process.env.ACES_API_KEY;
  if (!key) {
    throw new Error("ACES_API_KEY est absente de .env.local");
  }

  const response = await fetch(`${ACES_BASE}/${tool}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": key },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`AcesAPI a répondu ${response.status} pour ${tool}`);
  }

  const json = (await response.json()) as { data: T };
  return json.data;
}

export async function getSurfaceSplits(tour: Tour, id: string, season: number): Promise<AcesSurfaceSplitsResponse> {
  "use cache";
  cacheLife("days");

  if (USE_MOCKS) {
    const mock = await readMock<{ data: AcesSurfaceSplitsResponse }>("acesapi-surface-splits.json");
    return mock.data;
  }
  return postAces<AcesSurfaceSplitsResponse>("get_surface_splits", {
    player_id: id,
    season,
    league: tour === "wta" ? "wta" : "tennis",
  });
}
