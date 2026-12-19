import { cacheLife } from "next/cache";
import { USE_MOCKS, readMock } from "./mocks";
import type { Tour } from "./espn";
import type { AcesHeadToHeadResponse, AcesSurfaceSplitsResponse } from "./types/acesapi";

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

export type CreditsResult =
  | { status: "ok"; remaining: number }
  | { status: "mock" | "missing-key" | "refused" | "rate-limited" | "unavailable" };

export async function getCredits(): Promise<CreditsResult> {
  if (USE_MOCKS) {
    return { status: "mock" };
  }
  const key = process.env.ACES_API_KEY;
  if (!key) {
    return { status: "missing-key" };
  }

  const response = await fetch(`${ACES_BASE}/get_data_status`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": key },
    body: "{}",
    cache: "no-store",
  }).catch(() => null);

  if (!response) {
    return { status: "unavailable" };
  }
  if (response.status === 401 || response.status === 403) {
    return { status: "refused" };
  }
  if (response.status === 429) {
    return { status: "rate-limited" };
  }
  if (response.status === 402) {
    return { status: "ok", remaining: 0 };
  }

  const header = response.headers.get("x-credits-remaining");
  const remaining = Number(header);
  if (!response.ok || header === null || !Number.isFinite(remaining)) {
    return { status: "unavailable" };
  }
  return { status: "ok", remaining };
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

export async function getHeadToHead(tour: Tour, id: string, opponentId: string): Promise<AcesHeadToHeadResponse> {
  "use cache";
  cacheLife("days");

  if (USE_MOCKS) {
    const mock = await readMock<{ data: AcesHeadToHeadResponse }>("acesapi-head-to-head.json");
    const ids = JSON.stringify(mock.data).replaceAll('"3623"', JSON.stringify(id)).replaceAll('"3782"', JSON.stringify(opponentId));
    return JSON.parse(ids) as AcesHeadToHeadResponse;
  }
  return postAces<AcesHeadToHeadResponse>("get_head_to_head", {
    player_id: id,
    opponent_id: opponentId,
    league: tour === "wta" ? "wta" : "tennis",
  });
}
