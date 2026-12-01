package com.footballiq.backened.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TopScorerDTO {

    private int playerId;

    private String playerName;

    private String teamName;

    private String teamLogo;

    private int goals;
}