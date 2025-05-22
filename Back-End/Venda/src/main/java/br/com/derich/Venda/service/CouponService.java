package br.com.derich.Venda.service;

import br.com.derich.Venda.DTO.ApplyCouponResponse;
import br.com.derich.Venda.DTO.CouponData;
import br.com.derich.Venda.DiscountType;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;
import java.util.Optional;

@Service
public class CouponService {
    // define aqui seus cupons estáticos
    private final Map<String, CouponData> coupons = Map.of(
            "PROMO10", new CouponData(DiscountType.PERCENT, BigDecimal.valueOf(10)),
            "FIXO20",  new CouponData(DiscountType.FIXED,   BigDecimal.valueOf(20))
    );

    public ApplyCouponResponse applyCoupon(String code, BigDecimal cartTotal) {
        Optional<CouponData> dataOpt = Optional.ofNullable(coupons.get(code));
        if (dataOpt.isEmpty()) {
            return new ApplyCouponResponse(false, "Cupom inválido", BigDecimal.ZERO, cartTotal);
        }

        CouponData data = dataOpt.get();
        BigDecimal discount = switch (data.type()) {
            case FIXED   -> data.amount();
            case PERCENT -> cartTotal.multiply(data.amount()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        };
        BigDecimal newTotal = cartTotal.subtract(discount).max(BigDecimal.ZERO);

        return new ApplyCouponResponse(true, "Cupom aplicado com sucesso", data.amount(), newTotal);
    }
}
