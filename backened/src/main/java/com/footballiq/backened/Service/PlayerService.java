package com.footballiq.backened.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.footballiq.backened.DTO.PlayerDTO;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PlayerService {

    private static final Duration PLAYER_DETAILS_REDIS_TTL = Duration.ofHours(12);

    private final Map<Integer, PlayerDTO> playerCache = new ConcurrentHashMap<>();
    private final Map<Integer, Long> playerCacheTime = new ConcurrentHashMap<>();

    private final RedisCacheService redisCacheService;
    private final FootballApiClient footballApiClient;

    public PlayerService(
            RedisCacheService redisCacheService,
            FootballApiClient footballApiClient
    ) {
        this.redisCacheService = redisCacheService;
        this.footballApiClient = footballApiClient;
    }

    public PlayerDTO getPlayerDetails(int playerId) {
        Long cachedAt = playerCacheTime.get(playerId);
        PlayerDTO cachedPlayer = playerCache.get(playerId);
        if (cachedPlayer != null && cachedAt != null && System.currentTimeMillis() - cachedAt < 300000) {
            return cachedPlayer;
        }

        String redisKey = "footballiq:player:" + playerId;
        Optional<PlayerDTO> redisPlayer = redisCacheService.get(redisKey, PlayerDTO.class);

        if (redisPlayer.isPresent()) {
            playerCache.put(playerId, redisPlayer.get());
            playerCacheTime.put(playerId, System.currentTimeMillis());
            return redisPlayer.get();
        }

        String body = footballApiClient.get("/persons/" + playerId);

        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(body);

            List<String> competitions = new ArrayList<>();
            List<String> competitionLogos = new ArrayList<>();
            JsonNode comps = root.path("currentTeam").path("runningCompetitions");

            for (JsonNode comp : comps) {
                competitions.add(comp.path("name").asText());
                competitionLogos.add(comp.path("emblem").asText());
            }

            PlayerDTO player = new PlayerDTO(
                    root.path("id").asInt(),
                    root.path("name").asText(),
                    root.path("nationality").asText(),
                    root.path("position").asText(),
                    root.path("dateOfBirth").asText(),
                    root.path("shirtNumber").asInt() == 0 ? null : root.path("shirtNumber").asInt(),
                    root.path("currentTeam").path("name").asText(),
                    root.path("currentTeam").path("crest").asText(),
                    root.path("currentTeam").path("venue").asText(),
                    root.path("currentTeam").path("founded").asInt(),
                    root.path("currentTeam").path("clubColors").asText(),
                    root.path("currentTeam").path("website").asText(),
                    root.path("currentTeam").path("contract").path("start").isNull()
                            ? null
                            : root.path("currentTeam").path("contract").path("start").asText(),
                    root.path("currentTeam").path("contract").path("until").isNull()
                            ? null
                            : root.path("currentTeam").path("contract").path("until").asText(),
                    competitions,
                    competitionLogos
            );

            playerCache.put(playerId, player);
            playerCacheTime.put(playerId, System.currentTimeMillis());
            redisCacheService.set(redisKey, player, PLAYER_DETAILS_REDIS_TTL);

            return player;
        } catch (Exception e) {
            e.printStackTrace();
        }

        return null;
    }
}
