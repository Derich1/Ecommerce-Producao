package br.com.derich.Produto.integration;

import static org.junit.jupiter.api.Assertions.*;

import java.time.LocalDate;
import java.util.List;

import br.com.derich.Produto.entity.Produto;
import br.com.derich.Produto.repository.IProdutoRepository;
import br.com.derich.Produto.service.ProdutoService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

// Rodar com mvn verify pois é um teste de integração terminado em IT
@ActiveProfiles("test")
@SpringBootTest
class ProdutoServiceIT {

    @Autowired
    private ProdutoService produtoService;

    @Autowired
    private IProdutoRepository produtoRepository;

    @AfterEach
    void limparBase() {
        // garante que nada fica salvo após cada teste
        produtoRepository.deleteAll();
    }

    private Produto novoProduto() {
        Produto produto = new Produto();
        produto.setNome("Produto Integração");
        produto.setImagemUrl(List.of("http://img"));
        produto.setPrecoEmCentavos(1000);
        produto.setEstoque(10);
        produto.setPromotionStart(LocalDate.now().minusDays(1));
        produto.setPromotionEnd(LocalDate.now().plusDays(1));
        produto.setPromotionalPrice(800);
        return produto;
    }

    @Test
    void fluxoCompleto_deveCriarBuscarAtualizarListarEDeletarProduto() {
        // 🔹 CREATE
        Produto salvo = produtoService.cadastrarProduto(novoProduto());
        assertNotNull(salvo.getId());

        // 🔹 READ by ID
        Produto encontrado = produtoService.buscarProdutoPorId(salvo.getId());
        assertNotNull(encontrado);
        assertEquals("Produto Integração", encontrado.getNome());

        // 🔹 LIST
        List<Produto> produtos = produtoService.listarProdutos();
        assertEquals(1, produtos.size());

        // 🔹 UPDATE estoque
        produtoService.atualizarEstoque(salvo.getId(), 3);
        Produto atualizado = produtoService.buscarProdutoPorId(salvo.getId());
        assertEquals(7, atualizado.getEstoque());

        // 🔹 DELETE
        boolean deletado = produtoService.deletarProduto(salvo.getId());
        assertTrue(deletado);

        Produto apagado = produtoService.buscarProdutoPorId(salvo.getId());
        assertNull(apagado);
    }
}

