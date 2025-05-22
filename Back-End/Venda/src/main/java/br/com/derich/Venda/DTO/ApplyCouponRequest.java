package br.com.derich.Venda.DTO;

import java.math.BigDecimal;

public record ApplyCouponRequest(
        String code,
        BigDecimal cartTotal
) {}
