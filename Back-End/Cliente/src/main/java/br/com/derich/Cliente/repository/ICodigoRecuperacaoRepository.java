package br.com.derich.Cliente.repository;

import br.com.derich.Cliente.entity.CodigoRecuperacao;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ICodigoRecuperacaoRepository extends MongoRepository<CodigoRecuperacao, String> {
    Optional<CodigoRecuperacao> findByCodigo(String codigo);
}
