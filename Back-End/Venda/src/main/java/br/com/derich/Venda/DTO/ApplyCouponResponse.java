package br.com.derich.Venda.DTO;

import java.math.BigDecimal;

public record ApplyCouponResponse(
   Boolean valid,
   String message,
   BigDecimal discountValue,
   BigDecimal newTotal
) {}
