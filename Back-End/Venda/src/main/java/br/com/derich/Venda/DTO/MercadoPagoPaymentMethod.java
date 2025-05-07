package br.com.derich.Venda.DTO;

import com.fasterxml.jackson.annotation.JsonProperty;

public record MercadoPagoPaymentMethod(
    String id,
    String name,
    @JsonProperty("payment_type_id") String paymentTypeId
) {}
