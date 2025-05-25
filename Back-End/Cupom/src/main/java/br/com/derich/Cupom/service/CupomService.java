package br.com.derich.Cupom.service;

import br.com.derich.Cupom.DTO.ApplyCupomResponse;
import br.com.derich.Cupom.entity.Cupom;
import br.com.derich.Cupom.repository.CupomRepository;
import org.springframework.stereotype.Service;
import br.com.derich.Cupom.DiscountType;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;

import static br.com.derich.Cupom.DiscountType.FIXED;
import static br.com.derich.Cupom.DiscountType.PERCENT;

@Service
public class CupomService {

    private final CupomRepository repository;

    public CupomService(CupomRepository repository) {
        this.repository = repository;
    }

    public ApplyCupomResponse applyCoupon(String code, BigDecimal cartTotal) {
        Optional<Cupom> opt = repository.findById(code);
        if (opt.isEmpty()) {
            return new ApplyCupomResponse(false, "Cupom inválido", BigDecimal.ZERO, cartTotal, null);
        }

        Cupom coupon = opt.get();
        BigDecimal discount = switch (coupon.getType()) {
            case FIXED   -> coupon.getAmount();
            case PERCENT -> cartTotal.multiply(coupon.getAmount())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        };
        BigDecimal newTotal = cartTotal.subtract(discount).max(BigDecimal.ZERO);

        return new ApplyCupomResponse(true,
                "Cupom aplicado com sucesso",
                coupon.getAmount(),
                newTotal,
                coupon.getType());
    }

    // Métodos CRUD
    public List<Cupom> listAll() {
        return repository.findAll();
    }

    public Optional<Cupom> getByCode(String code) {
        return repository.findById(code);
    }

    public Cupom create(Cupom coupon) {
        if (repository.existsById(coupon.getCode())) {
            throw new IllegalArgumentException("Código já existe");
        }
        return repository.save(coupon);
    }

    public Cupom update(String code, Cupom coupon) {
        if (!repository.existsById(code)) {
            throw new IllegalArgumentException("Cupom não encontrado");
        }
        coupon.setCode(code);
        return repository.save(coupon);
    }

    public void delete(String code) {
        repository.deleteById(code);
    }
}
