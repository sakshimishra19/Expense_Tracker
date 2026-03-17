package com.expensetracker.dto;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseResponseDTO {

    private Long id;
    private Double amount;
    private String category;
    private String description;
    private LocalDate date;
    private Long userId;
    private String userName;
}
