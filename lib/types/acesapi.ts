export type AcesSurface = "hard" | "clay" | "grass";

export type AcesRecord = {
  wins: number;
  losses: number;
  win_pct: number;
};

export type AcesSurfaceSplit = AcesRecord & {
  surface: AcesSurface;
};

export type AcesSurfaceSplitsResponse = {
  tour: string;
  player_id: string;
  name: string;
  season: number | null;
  overall: AcesRecord;
  splits: AcesSurfaceSplit[];
};

export type AcesHeadToHeadSet = {
  set_no: number;
  games1: number;
  games2: number;
  tiebreak1: number | null;
  tiebreak2: number | null;
  winner: 1 | 2;
};

export type AcesHeadToHeadMatch = {
  match_id: string;
  tournament_id: string;
  tournament: string;
  season: number;
  surface: AcesSurface | "carpet";
  match_date: string;
  round: string;
  player1_id: string;
  player2_id: string;
  winner_id: string;
  outcome: string;
  score: string;
  sets: AcesHeadToHeadSet[];
};

export type AcesHeadToHeadResponse = {
  tour: string;
  players: { player_id: string; name: string }[];
  summary: {
    matches: number;
    wins: Record<string, number>;
    sets_won: Record<string, number>;
    by_surface: Partial<Record<AcesSurface, Record<string, number>>>;
    in_finals: Record<string, number>;
    walkovers: number;
  };
  matches: AcesHeadToHeadMatch[];
};
