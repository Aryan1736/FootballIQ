package com.footballiq.backened.Service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.footballiq.backened.DTO.SearchResultDTO;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SearchService {

    private static final String[] SUPPORTED_LEAGUES = { "PL", "PD", "BL1", "SA", "FL1" };
    private static final Duration TEAM_DIRECTORY_TTL = Duration.ofHours(24);
    private static final long TEAM_DIRECTORY_TTL_MS = TEAM_DIRECTORY_TTL.toMillis();

    private final RedisCacheService redisCacheService;
    private final FootballApiClient footballApiClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private final Map<Integer, SearchResultDTO> playerIndex = new ConcurrentHashMap<>();
    private final Map<String, List<SearchResultDTO>> leagueTeamsCache = new ConcurrentHashMap<>();
    private final Map<String, Long> leagueTeamsCacheTime = new ConcurrentHashMap<>();

    public SearchService(RedisCacheService redisCacheService, FootballApiClient footballApiClient) {
        this.redisCacheService = redisCacheService;
        this.footballApiClient = footballApiClient;
    }

    public void registerPlayer(int id, String name) {
        if (name == null || name.isBlank()) {
            return;
        }

        SearchResultDTO existing = playerIndex.putIfAbsent(
                id,
                new SearchResultDTO(id, name, "PLAYER", "")
        );

        if (existing == null) {
            System.out.println("REGISTERED: " + name);
        }
    }

    public List<SearchResultDTO> searchTeams(String query) {
        if (query == null || query.isBlank()) {
            return List.of();
        }

        String normalizedQuery = query.trim().toLowerCase();
        List<SearchResultDTO> results = new ArrayList<>();

        for (String league : SUPPORTED_LEAGUES) {
            for (SearchResultDTO team : getLeagueTeams(league)) {
                if (team.getName() != null && team.getName().toLowerCase().contains(normalizedQuery)) {
                    results.add(team);
                }
            }
        }

        return results;
    }

    private List<SearchResultDTO> getLeagueTeams(String leagueCode) {
        Long cachedAt = leagueTeamsCacheTime.get(leagueCode);
        List<SearchResultDTO> cachedTeams = leagueTeamsCache.get(leagueCode);

        if (cachedTeams != null && cachedAt != null
                && (System.currentTimeMillis() - cachedAt) < TEAM_DIRECTORY_TTL_MS) {
            return cachedTeams;
        }

        String redisKey = "footballiq:teams:" + leagueCode;
        Optional<List<SearchResultDTO>> redisTeams = redisCacheService.get(
                redisKey,
                new TypeReference<List<SearchResultDTO>>() {}
        );

        if (redisTeams.isPresent()) {
            List<SearchResultDTO> teams = redisTeams.get();
            leagueTeamsCache.put(leagueCode, teams);
            leagueTeamsCacheTime.put(leagueCode, System.currentTimeMillis());
            return teams;
        }

        List<SearchResultDTO> fetchedTeams = fetchLeagueTeamsFromApi(leagueCode);
        if (!fetchedTeams.isEmpty()) {
            leagueTeamsCache.put(leagueCode, fetchedTeams);
            leagueTeamsCacheTime.put(leagueCode, System.currentTimeMillis());
            redisCacheService.set(redisKey, fetchedTeams, TEAM_DIRECTORY_TTL);
        }

        return fetchedTeams;
    }

    private List<SearchResultDTO> fetchLeagueTeamsFromApi(String leagueCode) {
        List<SearchResultDTO> leagueTeams = new ArrayList<>();

        try {
            String responseBody = footballApiClient.get("/competitions/" + leagueCode + "/teams");
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode teams = root.path("teams");

            for (JsonNode team : teams) {
                leagueTeams.add(new SearchResultDTO(
                        team.path("id").asInt(),
                        team.path("name").asText(),
                        "TEAM",
                        team.path("crest").asText()
                ));
            }
        } catch (FootballApiException ex) {
            if (ex.getStatusCode().value() == HttpStatus.TOO_MANY_REQUESTS.value()) {
                throw ex;
            }
            System.out.println("Failed to fetch teams for league " + leagueCode + ": " + ex.getReason());
        } catch (Exception e) {
            System.out.println("Failed to parse teams for league " + leagueCode + ": " + e.getMessage());
        }

        return leagueTeams;
    }

    public List<SearchResultDTO> searchPlayers(String query) {
        if (query == null || query.isBlank()) {
            return List.of();
        }

        String normalizedQuery = query.trim().toLowerCase();
        return playerIndex.values()
                .stream()
                .filter(p -> p.getName() != null && p.getName().toLowerCase().contains(normalizedQuery))
                .toList();
    }

    public List<SearchResultDTO> performSearch(String query) {
        List<SearchResultDTO> results = new ArrayList<>();
        results.addAll(searchTeams(query));
        results.addAll(searchPlayers(query));
        return results;
    }
}
