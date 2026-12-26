// Riot groups its servers in clusters. These are the ones that can search a player by Riot ID, and
// the value is what the backend receives: "americas" -> https://americas.api.riotgames.com
export const REGION_CLUSTERS = ['americas', 'asia', 'europe'] as const;

export type RegionCluster = (typeof REGION_CLUSTERS)[number];
