import apiClient from "./apiClient";
import { fetchWithCache, getCachedEntry } from "./apiCache";

const API_URL = "/api/football";

const TTL = {
    STANDINGS: 2 * 60 * 1000,
    MATCHES: 2 * 60 * 1000,
    RESULTS: 5 * 60 * 1000,
    SCORERS: 5 * 60 * 1000,
    TEAM_DETAILS: 10 * 60 * 1000,
    TEAM_MATCHES: 5 * 60 * 1000,
    TEAM_PREVIOUS_MATCHES: 5 * 60 * 1000,
    PLAYER_DETAILS: 10 * 60 * 1000,
    SEARCH: 10 * 60 * 1000
};

const keys = {
    standings: (league) => `standings:${league}`,
    matches: (league) => `matches:${league}`,
    results: (league) => `results:${league}`,
    scorers: (league) => `scorers:${league}`,
    teamDetails: (id) => `team-details:${id}`,
    teamMatches: (id) => `team-matches:${id}`,
    teamPreviousMatches: (teamId) => `team-previous-matches:${teamId}`,
    playerDetails: (id) => `player-details:${id}`,
    search: (query) => `search:${String(query || "").trim().toLowerCase()}`
};

export const getCachedStandings = (league) => getCachedEntry(keys.standings(league));
export const getCachedMatches = (league) => getCachedEntry(keys.matches(league));
export const getCachedFinishedMatches = (league) => getCachedEntry(keys.results(league));
export const getCachedTopScorers = (league) => getCachedEntry(keys.scorers(league));
export const getCachedTeamDetails = (id) => getCachedEntry(keys.teamDetails(id));
export const getCachedTeamPreviousMatches = (teamId) => getCachedEntry(keys.teamPreviousMatches(teamId));
export const getCachedPlayerDetails = (id) => getCachedEntry(keys.playerDetails(id));

export const getStandings = (league, config = {}) =>
    fetchWithCache(
        keys.standings(league),
        TTL.STANDINGS,
        () => apiClient.get(`${API_URL}/standings/${league}`),
        config
    );

export const getMatches = (league, config = {}) =>
    fetchWithCache(
        keys.matches(league),
        TTL.MATCHES,
        () => apiClient.get(`${API_URL}/matches/${league}`),
        config
    );

export const getTeamDetails = (id, config = {}) =>
    fetchWithCache(
        keys.teamDetails(id),
        TTL.TEAM_DETAILS,
        () => apiClient.get(`${API_URL}/team/${id}`),
        config
    );

export const getTeamMatches = (id, config = {}) =>
    fetchWithCache(
        keys.teamMatches(id),
        TTL.TEAM_MATCHES,
        () => apiClient.get(`${API_URL}/team/${id}/matches`),
        config
    );

export const getTeamPreviousMatches = (teamId, config = {}) =>
    fetchWithCache(
        keys.teamPreviousMatches(teamId),
        TTL.TEAM_PREVIOUS_MATCHES,
        () => apiClient.get(`${API_URL}/team/${teamId}/previous-matches`),
        config
    );

export const getFinishedMatches = (league, config = {}) =>
    fetchWithCache(
        keys.results(league),
        TTL.RESULTS,
        () => apiClient.get(`${API_URL}/results/${league}`),
        config
    );

export const getTopScorers = (league, config = {}) =>
    fetchWithCache(
        keys.scorers(league),
        TTL.SCORERS,
        () => apiClient.get(`${API_URL}/scorers/${league}`),
        config
    );

export const getPlayerDetails = (id, config = {}) =>
    fetchWithCache(
        keys.playerDetails(id),
        TTL.PLAYER_DETAILS,
        () => apiClient.get(`${API_URL}/player/${id}`),
        config
    );

export const searchEntities = (query, config = {}) =>
    fetchWithCache(
        keys.search(query),
        TTL.SEARCH,
        () =>
            apiClient.get(`${API_URL}/search`, {
                params: { query }
            }),
        config
    );
