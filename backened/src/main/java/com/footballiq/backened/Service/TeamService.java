package com.footballiq.backened.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TeamService {

    private static final Duration TEAM_DETAILS_REDIS_TTL = Duration.ofHours(6);

    private final SearchService searchService;
    private final RedisCacheService redisCacheService;
    private final FootballApiClient footballApiClient;

    private final Map<Integer, String> teamCache = new ConcurrentHashMap<>();
    private final Map<Integer, Long> teamCacheTime = new ConcurrentHashMap<>();

    public TeamService(
            SearchService searchService,
            RedisCacheService redisCacheService,
            FootballApiClient footballApiClient
    ) {
        this.searchService = searchService;
        this.redisCacheService = redisCacheService;
        this.footballApiClient = footballApiClient;
    }

    public String getTeamDetails(int id) {
        Long cachedAt = teamCacheTime.get(id);
        String cachedBody = teamCache.get(id);
        if (cachedBody != null && cachedAt != null && System.currentTimeMillis() - cachedAt < 300000) {
            registerSquadPlayers(cachedBody);
            return cachedBody;
        }

        String redisKey = "footballiq:team:" + id + ":details";
        Optional<String> redisTeam = redisCacheService.get(redisKey, String.class);

        if (redisTeam.isPresent()) {
            String body = redisTeam.get();
            teamCache.put(id, body);
            teamCacheTime.put(id, System.currentTimeMillis());
            registerSquadPlayers(body);
            return body;
        }

        String body = footballApiClient.get("/teams/" + id);
        registerSquadPlayers(body);

        teamCache.put(id, body);
        teamCacheTime.put(id, System.currentTimeMillis());
        redisCacheService.set(redisKey, body, TEAM_DETAILS_REDIS_TTL);

        return body;
    }

    public String getTeamMatches(int id) {
        String redisKey = "footballiq:team:" + id + ":matches";
        Optional<String> redisTeamMatches = redisCacheService.get(redisKey, String.class);

        if (redisTeamMatches.isPresent()) {
            return redisTeamMatches.get();
        }

        String body = footballApiClient.get("/teams/" + id + "/matches?limit=5");
        redisCacheService.set(redisKey, body);

        return body;
    }

    private void registerSquadPlayers(String body) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(body);
            JsonNode squad = root.path("squad");

            for (JsonNode player : squad) {
                searchService.registerPlayer(
                        player.path("id").asInt(),
                        player.path("name").asText()
                );
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
