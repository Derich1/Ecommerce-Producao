package br.com.derich.Venda.DTO;

import br.com.derich.Venda.DiscountType;

import java.math.BigDecimal;

public record CouponData(DiscountType type, BigDecimal amount) { }
