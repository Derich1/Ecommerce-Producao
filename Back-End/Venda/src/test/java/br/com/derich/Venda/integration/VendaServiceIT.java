package br.com.derich.Venda.integration;

import br.com.derich.DTO.VendaDTO;
import br.com.derich.Venda.entity.Venda;
import br.com.derich.Venda.repository.IFreteRepository;
import br.com.derich.Venda.repository.IVendaRepository;
import br.com.derich.Venda.service.VendaService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@ActiveProfiles("test")
@SpringBootTest
class VendaServiceIT {

    @Autowired
    private VendaService vendaService;

    @Autowired
    private IVendaRepository vendaRepository;

    @Autowired
    private IFreteRepository freteRepository;

    @AfterEach
    void limparBase() {
        // garante que nada fica salvo após cada teste
        vendaRepository.deleteAll();
    }

    @Test
    void fluxoCompleto_integracao_salvarEAtualizarVenda() {
        // 🔹 Limpa base antes do teste
        vendaRepository.deleteAll();
        freteRepository.deleteAll();

        // ================= ARRANGE =================
        VendaDTO vendaDTO = getVendaDTO();

        // ================= ACT 1 - SALVAR =================
        Venda vendaSalva = vendaService.salvarVenda(vendaDTO);

        // ================= ASSERT 1 =================
        assertNotNull(vendaSalva.getId());
        assertEquals("cliente-123", vendaSalva.getClienteId());
        assertEquals(
                new BigDecimal("100.00"),
                vendaSalva.getTotal()
        );
        assertEquals("Pendente", vendaSalva.getStatusEtiqueta());

        // ================= ACT 2 - ATUALIZAR =================
        VendaDTO atualizacao = new VendaDTO();
        atualizacao.setMetodoPagamento("Pix");
        atualizacao.setStatusPagamento("Aprovado");
        atualizacao.setEnderecoEntrega("Rua Nova, 999");

        Venda vendaAtualizada = vendaService.atualizarVenda(vendaSalva.getId(), atualizacao);

        // ================= ASSERT 2 =================
        assertEquals("Pix", vendaAtualizada.getMetodoPagamento());
        assertEquals("Aprovado", vendaAtualizada.getStatusPagamento());
        assertEquals("Rua Nova, 999", vendaAtualizada.getEnderecoEntrega());

        // ================= ACT 3 - BUSCAR DO BANCO =================
        Venda doBanco = vendaRepository.findById(vendaSalva.getId()).orElseThrow();

        // ================= ASSERT 3 (garantia REAL de persistência) =================
        assertEquals("Pix", doBanco.getMetodoPagamento());
        assertEquals("Aprovado", doBanco.getStatusPagamento());
        assertEquals("Rua Nova, 999", doBanco.getEnderecoEntrega());
    }

    private static VendaDTO getVendaDTO() {
        VendaDTO vendaDTO = new VendaDTO();
        vendaDTO.setClienteId("cliente-123");
        vendaDTO.setTotal(10000L); // R$ 100,00 em centavos
        vendaDTO.setStatus("Pendente");
        vendaDTO.setMetodoPagamento("Cartao");
        vendaDTO.setStatusPagamento("Pendente");
        vendaDTO.setEnderecoEntrega("Rua Teste, 123");
        vendaDTO.setDataVenda("2026-04-20");
        vendaDTO.setEmailCliente("cliente@email.com");
        vendaDTO.setStatusEtiqueta("Pendente");
        vendaDTO.setProdutos(List.of()); // sem produtos para simplificar
        return vendaDTO;
    }
}
