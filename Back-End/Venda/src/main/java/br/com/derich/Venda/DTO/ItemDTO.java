package br.com.derich.Venda.DTO;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record ItemDTO(

        @NotNull String id,

        @NotNull String title,

        String description,

        @NotNull Integer quantity,

        @NotNull BigDecimal unitaryValue
) {}
