package com.footballiq.backened.Service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.footballiq.backened.DTO.MatchDTO;
import com.footballiq.backened.DTO.StandingDTO;
import com.footballiq.backened.DTO.TeamMatchDTO;
import com.footballiq.backened.DTO.TopScorerDTO;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class FootballService {

    private static final Duration UPCOMING_MATCHES_REDIS_TTL = Duration.ofMinutes(15);

    private final Map<String, List<StandingDTO>> standingsCache = new ConcurrentHashMap<>();
    private final Map<String, Long> standingsCacheTime = new ConcurrentHashMap<>();

    private final Map<String, List<MatchDTO>> matchesCache = new ConcurrentHashMap<>();
    private final Map<String, Long> matchesCacheTime = new ConcurrentHashMap<>();

    private final Map<Integer, List<TeamMatchDTO>> teamPreviousMatchesCache = new ConcurrentHashMap<>();
    private final Map<Integer, Long> teamPreviousMatchesCacheTime = new ConcurrentHashMap<>();

    private final Map<String, List<MatchDTO>> finishedMatchesCache = new ConcurrentHashMap<>();
    private final Map<String, Long> finishedMatchesCacheTime = new ConcurrentHashMap<>();

    private final Map<String, List<TopScorerDTO>> scorersCache = new ConcurrentHashMap<>();
    private final Map<String, Long> scorersCacheTime = new ConcurrentHashMap<>();

    private final SearchService searchService;
    private final RedisCacheService redisCacheService;
    private final FootballApiClient footballApiClient;

    public FootballService(
            SearchService searchService,
            RedisCacheService redisCacheService,
            FootballApiClient footballApiClient
    ) {
        this.searchService = searchService;
        this.redisCacheService = redisCacheService;
        this.footballApiClient = footballApiClient;
    }

    public List<StandingDTO> getStandings(String leagueCode) {
        Long cachedAt = standingsCacheTime.get(leagueCode);
        List<StandingDTO> cached = standingsCache.get(leagueCode);
        if (cached != null && cachedAt != null && System.currentTimeMillis() - cachedAt < 300000) {
            return cached;
        }

        String redisKey = "footballiq:standings:" + leagueCode;
        Optional<List<StandingDTO>> redisStandings = redisCacheService.get(
                redisKey,
                new TypeReference<List<StandingDTO>>() {}
        );

        if (redisStandings.isPresent()) {
            standingsCache.put(leagueCode, redisStandings.get());
            standingsCacheTime.put(leagueCode, System.currentTimeMillis());
            return redisStandings.get();
        }

        String body = footballApiClient.get("/competitions/" + leagueCode + "/standings");

        try {
            List<StandingDTO> standingsList = new ArrayList<>();
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(body);
            JsonNode standingsNode = root.path("standings");

            if (standingsNode.isEmpty()) {
                return standingsList;
            }

            JsonNode table = standingsNode.get(0).path("table");
            for (JsonNode team : table) {
                standingsList.add(new StandingDTO(
                        team.path("team").path("id").asInt(),
                        team.path("position").asInt(),
                        team.path("team").path("name").asText(),
                        team.path("points").asInt(),
                        team.path("team").path("crest").asText(),
                        team.path("won").asInt(),
                        team.path("draw").asInt(),
                        team.path("lost").asInt(),
                        team.path("goalsFor").asInt(),
                        team.path("goalsAgainst").asInt(),
                        team.path("goalDifference").asInt(),
                        team.path("playedGames").asInt()
                ));
            }

            standingsCache.put(leagueCode, standingsList);
            standingsCacheTime.put(leagueCode, System.currentTimeMillis());
            redisCacheService.set(redisKey, standingsList);

            return standingsList;
        } catch (Exception e) {
            System.out.println(e.getMessage());
            return new ArrayList<>();
        }
    }

    public List<MatchDTO> getMatches(String leagueCode) {
        Long cachedAt = matchesCacheTime.get(leagueCode);
        List<MatchDTO> cached = matchesCache.get(leagueCode);
        if (cached != null && cachedAt != null && System.currentTimeMillis() - cachedAt < 300000) {
            return cached;
        }

        String redisKey = "footballiq:matches:" + leagueCode;
        Optional<List<MatchDTO>> redisMatches = redisCacheService.get(
                redisKey,
                new TypeReference<List<MatchDTO>>() {}
        );

        if (redisMatches.isPresent()) {
            matchesCache.put(leagueCode, redisMatches.get());
            matchesCacheTime.put(leagueCode, System.currentTimeMillis());
            return redisMatches.get();
        }

        String body = footballApiClient.get("/competitions/" + leagueCode + "/matches");

        try {
            List<MatchDTO> matchList = new ArrayList<>();
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(body);
            JsonNode matches = root.path("matches");

            if (matches.isEmpty()) {
                return matchList;
            }

            for (JsonNode match : matches) {
                String status = match.path("status").asText();
                if (!status.equals("TIMED")) {
                    continue;
                }

                Integer homeScore = match.path("score").path("fullTime").path("home").isNull()
                        ? null
                        : match.path("score").path("fullTime").path("home").asInt();

                Integer awayScore = match.path("score").path("fullTime").path("away").isNull()
                        ? null
                        : match.path("score").path("fullTime").path("away").asInt();

                matchList.add(new MatchDTO(
                        match.path("id").asInt(),
                        match.path("homeTeam").path("id").asInt(),
                        match.path("awayTeam").path("id").asInt(),
                        match.path("homeTeam").path("name").asText(),
                        match.path("awayTeam").path("name").asText(),
                        match.path("homeTeam").path("crest").asText(),
                        match.path("awayTeam").path("crest").asText(),
                        match.path("utcDate").asText(),
                        status,
                        homeScore,
                        awayScore
                ));
            }

            matchesCache.put(leagueCode, matchList);
            matchesCacheTime.put(leagueCode, System.currentTimeMillis());
            redisCacheService.set(redisKey, matchList, UPCOMING_MATCHES_REDIS_TTL);

            return matchList;
        } catch (Exception e) {
            System.out.println(e.getMessage());
            return new ArrayList<>();
        }
    }

    public List<TeamMatchDTO> getTeamPreviousMatches(int teamId) {
        Long cachedAt = teamPreviousMatchesCacheTime.get(teamId);
        List<TeamMatchDTO> cachedMatches = teamPreviousMatchesCache.get(teamId);

        if (cachedMatches != null && cachedAt != null
                && System.currentTimeMillis() - cachedAt < 300000) {
            return cachedMatches;
        }

        String redisKey = "footballiq:team:" + teamId + ":previous-matches";
        Optional<List<TeamMatchDTO>> redisTeamMatches = redisCacheService.get(
                redisKey,
                new TypeReference<List<TeamMatchDTO>>() {}
        );

        if (redisTeamMatches.isPresent()) {
            teamPreviousMatchesCache.put(teamId, redisTeamMatches.get());
            teamPreviousMatchesCacheTime.put(teamId, System.currentTimeMillis());
            return redisTeamMatches.get();
        }

        String body = footballApiClient.get("/teams/" + teamId + "/matches?status=FINISHED&limit=10");
        List<TeamMatchDTO> matchesList = new ArrayList<>();

        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(body);
            JsonNode matches = root.path("matches");

            for (JsonNode match : matches) {
                matchesList.add(new TeamMatchDTO(
                        match.path("id").asInt(),
                        match.path("homeTeam").path("id").asInt(),
                        match.path("awayTeam").path("id").asInt(),
                        match.path("homeTeam").path("name").asText(),
                        match.path("awayTeam").path("name").asText(),
                        match.path("homeTeam").path("crest").asText(),
                        match.path("awayTeam").path("crest").asText(),
                        match.path("score").path("fullTime").path("home").asInt(),
                        match.path("score").path("fullTime").path("away").asInt(),
                        match.path("status").asText(),
                        match.path("utcDate").asText()
                ));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        if (!matchesList.isEmpty()) {
            teamPreviousMatchesCache.put(teamId, matchesList);
            teamPreviousMatchesCacheTime.put(teamId, System.currentTimeMillis());
        }

        redisCacheService.set(redisKey, matchesList);
        return matchesList;
    }

    public List<MatchDTO> getFinishedMatches(String leagueCode) {
        Long cachedAt = finishedMatchesCacheTime.get(leagueCode);
        List<MatchDTO> cached = finishedMatchesCache.get(leagueCode);
        if (cached != null && cachedAt != null && System.currentTimeMillis() - cachedAt < 300000) {
            return cached;
        }

        String redisKey = "footballiq:results:" + leagueCode;
        Optional<List<MatchDTO>> redisResults = redisCacheService.get(
                redisKey,
                new TypeReference<List<MatchDTO>>() {}
        );

        if (redisResults.isPresent()) {
            finishedMatchesCache.put(leagueCode, redisResults.get());
            finishedMatchesCacheTime.put(leagueCode, System.currentTimeMillis());
            return redisResults.get();
        }

        String body = footballApiClient.get("/competitions/" + leagueCode + "/matches?status=FINISHED");
        List<MatchDTO> matchList = new ArrayList<>();

        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(body);
            JsonNode matches = root.path("matches");

            for (JsonNode match : matches) {
                Integer homeScore = match.path("score").path("fullTime").path("home").isNull()
                        ? null
                        : match.path("score").path("fullTime").path("home").asInt();

                Integer awayScore = match.path("score").path("fullTime").path("away").isNull()
                        ? null
                        : match.path("score").path("fullTime").path("away").asInt();

                matchList.add(new MatchDTO(
                        match.path("id").asInt(),
                        match.path("homeTeam").path("id").asInt(),
                        match.path("awayTeam").path("id").asInt(),
                        match.path("homeTeam").path("name").asText(),
                        match.path("awayTeam").path("name").asText(),
                        match.path("homeTeam").path("crest").asText(),
                        match.path("awayTeam").path("crest").asText(),
                        match.path("utcDate").asText(),
                        match.path("status").asText(),
                        homeScore,
                        awayScore
                ));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        Collections.reverse(matchList);
        if (matchList.size() > 15) {
            matchList = matchList.subList(0, 15);
        }

        finishedMatchesCache.put(leagueCode, matchList);
        finishedMatchesCacheTime.put(leagueCode, System.currentTimeMillis());
        redisCacheService.set(redisKey, matchList);

        return matchList;
    }

    public List<TopScorerDTO> getTopScorers(String leagueCode) {
        Long cachedAt = scorersCacheTime.get(leagueCode);
        List<TopScorerDTO> cached = scorersCache.get(leagueCode);
        if (cached != null && cachedAt != null && System.currentTimeMillis() - cachedAt < 300000) {
            for (TopScorerDTO scorer : cached) {
                searchService.registerPlayer(scorer.getPlayerId(), scorer.getPlayerName());
            }
            return cached;
        }

        String redisKey = "footballiq:scorers:" + leagueCode;
        Optional<List<TopScorerDTO>> redisScorers = redisCacheService.get(
                redisKey,
                new TypeReference<List<TopScorerDTO>>() {}
        );

        if (redisScorers.isPresent()) {
            List<TopScorerDTO> cachedScorers = redisScorers.get();
            scorersCache.put(leagueCode, cachedScorers);
            scorersCacheTime.put(leagueCode, System.currentTimeMillis());
            for (TopScorerDTO scorer : cachedScorers) {
                searchService.registerPlayer(scorer.getPlayerId(), scorer.getPlayerName());
            }
            return cachedScorers;
        }

        String body = footballApiClient.get("/competitions/" + leagueCode + "/scorers");
        List<TopScorerDTO> scorers = new ArrayList<>();

        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(body);
            JsonNode scorersNode = root.path("scorers");

            for (JsonNode scorer : scorersNode) {
                scorers.add(new TopScorerDTO(
                        scorer.path("player").path("id").asInt(),
                        scorer.path("player").path("name").asText(),
                        scorer.path("team").path("name").asText(),
                        scorer.path("team").path("crest").asText(),
                        scorer.path("goals").asInt()
                ));

                searchService.registerPlayer(
                        scorer.path("player").path("id").asInt(),
                        scorer.path("player").path("name").asText()
                );
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        scorersCache.put(leagueCode, scorers);
        scorersCacheTime.put(leagueCode, System.currentTimeMillis());
        redisCacheService.set(redisKey, scorers);

        return scorers;
    }
}
