package br.com.derich.Cupom.DTO;

import br.com.derich.Cupom.DiscountType;

import java.math.BigDecimal;

public record ApplyCupomResponse(
        Boolean valid,
        String message,
        BigDecimal discountValue,
        BigDecimal newTotal,
        DiscountType type
) {}
