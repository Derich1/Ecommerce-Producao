package br.com.derich.Cupom.controller;

import br.com.derich.Cupom.DTO.ApplyCupomResponse;
import br.com.derich.Cupom.entity.Cupom;
import br.com.derich.Cupom.service.CupomService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@CrossOrigin(origins = {"https://voceperfumada.com.br", "https://www.voceperfumada.com.br"}, allowedHeaders = "*")
@RestController
@RequestMapping("/cupom")
public class CupomController {

    private final CupomService service;

    public CupomController(CupomService service) {
        this.service = service;
    }

    // Lista todos
    @GetMapping
    public List<Cupom> list() {
        return service.listAll();
    }

    // Cria novo
    @PostMapping("/cadastrar")
    public ResponseEntity<Cupom> create(@RequestBody Cupom cupom) {
        try {
            Cupom saved = service.create(cupom);
            return ResponseEntity.ok(saved);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Consulta por código
    @GetMapping("/{code}")
    public ResponseEntity<Cupom> get(@PathVariable String code) {
        return service.getByCode(code)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Atualiza
    @PutMapping("/{code}")
    public ResponseEntity<Cupom> update(@PathVariable String code,
                                         @RequestBody Cupom cupom) {
        try {
            Cupom updated = service.update(code, cupom);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.notFound().build();
        }
    }

    // Deleta
    @DeleteMapping("/{code}")
    public ResponseEntity<Void> delete(@PathVariable String code) {
        service.delete(code);
        return ResponseEntity.noContent().build();
    }

    // Endpoint para aplicação do cupom
    @PostMapping("/{code}/apply")
    public ApplyCupomResponse apply(@PathVariable String code,
                                    @RequestParam("cartTotal") BigDecimal cartTotal) {
        return service.applyCoupon(code, cartTotal);
    }
}
