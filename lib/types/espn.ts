export type EspnRankAthlete = {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  shortname: string;
  flag: string;
  flagAltText: string;
  headshot: string;
  age: number;
  citizenshipCountry: string;
};

export type EspnRank = {
  current: number;
  previous: number;
  points: number;
  trend: string;
  athlete: EspnRankAthlete;
};

export type EspnRanking = {
  name: string;
  update: string;
  ranks: EspnRank[];
};

export type EspnRankingsResponse = {
  rankings: EspnRanking[];
};
