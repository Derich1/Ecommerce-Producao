package br.com.derich.Venda.DTO;


public record PaymentMethodResponse(
        boolean dualCard,
        String creditId,
        String debitId
) {}
