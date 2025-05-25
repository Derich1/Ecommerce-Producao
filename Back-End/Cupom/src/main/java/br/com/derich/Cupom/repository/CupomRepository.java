package br.com.derich.Cupom.repository;

import br.com.derich.Cupom.entity.Cupom;
import com.stripe.model.Coupon;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CupomRepository extends MongoRepository<Cupom, String> {
}
