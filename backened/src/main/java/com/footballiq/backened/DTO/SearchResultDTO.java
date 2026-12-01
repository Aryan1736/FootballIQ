package com.footballiq.backened.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SearchResultDTO {

    private int id;

    private String name;

    private String type;

    private String logo;
}