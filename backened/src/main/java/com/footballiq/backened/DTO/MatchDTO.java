package com.footballiq.backened.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MatchDTO {

    private int matchId;

    private int homeTeamId;
    private int awayTeamId;

    private String homeTeam;
    private String awayTeam;

    private String homeLogo;
    private String awayLogo;

    private String matchDate;
    private String status;

    private Integer homeScore;
    private Integer awayScore;
}