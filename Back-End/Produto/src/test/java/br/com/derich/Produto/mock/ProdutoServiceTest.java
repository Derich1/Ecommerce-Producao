package br.com.derich.Produto.mock;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import br.com.derich.Produto.entity.Produto;
import br.com.derich.Produto.repository.IProdutoRepository;
import br.com.derich.Produto.service.ProdutoService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

// Todos os testes são mock, testes unitários. Nada acontece no banco de dados
// Rodar com mvn test pois é um teste unitário terminado em Test
// Teste unitário de Service: Service = real; Dependências (Repository, Client, Gateway, etc.) = mock
@ExtendWith(MockitoExtension.class)
public class ProdutoServiceTest {

    @Mock
    private IProdutoRepository produtoRepository;

    @InjectMocks
    private ProdutoService produtoService;

    private Produto novoProduto() {
        Produto produto = new Produto();
        produto.setNome("Produto Teste");
        produto.setImagemUrl(List.of("http://img"));
        produto.setPrecoEmCentavos(1000);
        produto.setEstoque(10);
        produto.setPromotionStart(LocalDate.now().minusDays(1));
        produto.setPromotionEnd(LocalDate.now().plusDays(1));
        produto.setPromotionalPrice(800);
        return produto;
    }

    @Test
    void cadastrarProdutoDeveSalvarERetornarProduto() {
        Produto produto = novoProduto();

        // faz o save retornar o mesmo produto salvo (comportamento comum)
        when(produtoRepository.save(any(Produto.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Produto salvo = produtoService.cadastrarProduto(produto);

        assertNotNull(salvo);
        assertEquals(produto.getNome(), salvo.getNome());
        verify(produtoRepository, times(1)).save(produto);
    }

    @Test
    void givenProdutosDesordenados_whenListarProdutos_thenRetornaOrdenadosPorNome() {
        Produto p1 = novoProduto();
        Produto p2 = novoProduto();
        p2.setNome("A outro produto");

        when(produtoRepository.findAll(any(Sort.class))).thenReturn(List.of(p2, p1));

        List<Produto> lista = produtoService.listarProdutos();

        assertNotNull(lista);
        assertEquals(2, lista.size());
        // verificar que chamou findAll com Sort asc por "nome"
        verify(produtoRepository).findAll(eq(Sort.by(Sort.Direction.ASC, "nome")));
    }

    @Test
    void buscarProdutoPorId_quandoExistir_deveRetornarProduto() {
        Produto produto = novoProduto();
        when(produtoRepository.findById("1"))
                .thenReturn(Optional.of(produto));

        Produto encontrado = produtoService.buscarProdutoPorId("1");

        assertNotNull(encontrado);
        assertEquals(produto.getNome(), encontrado.getNome());
    }

    @Test
    void buscarProdutoPorId_quandoNaoExistir_deveRetornarNull() {
        when(produtoRepository.findById("x")).thenReturn(Optional.empty());

        Produto encontrado = produtoService.buscarProdutoPorId("x");

        assertNull(encontrado);
    }

    @Test
    void atualizarEstoque_quandoEstoqueSuficiente_deveDiminuirEstoqueESalvar() {
        Produto produto = novoProduto(); // estoque 10

//        retorna o próprio objeto quando busca pelo id 1
        when(produtoRepository.findById("1")).thenReturn(Optional.of(produto));
        when(produtoRepository.save(any(Produto.class))).thenAnswer(inv -> inv.getArgument(0));

        produtoService.atualizarEstoque("1", 4);

        ArgumentCaptor<Produto> captor = ArgumentCaptor.forClass(Produto.class);
        verify(produtoRepository).save(captor.capture());

        Produto salvo = captor.getValue();
        assertEquals(6, salvo.getEstoque()); // 10 - 4 = 6
    }

    @Test
    void atualizarEstoque_quandoEstoqueInsuficiente_deveLancarException() {
        Produto produto = novoProduto();
        produto.setEstoque(2);
        when(produtoRepository.findById("1")).thenReturn(Optional.of(produto));

        RuntimeException exc = assertThrows(RuntimeException.class, () -> produtoService.atualizarEstoque("1", 5));
        assertTrue(exc.getMessage().contains("Estoque insuficiente"));
        verify(produtoRepository, never()).save(any());
    }

    @Test
    void atualizarProduto_quandoExistir_deveAtualizarCamposESalvar() {
        Produto existente = novoProduto();

        Produto atualizado = new Produto();
        atualizado.setImagemUrl(List.of("http://nova"));
        atualizado.setPrecoEmCentavos(2000);
        atualizado.setEstoque(50);
        atualizado.setPromotionStart(LocalDate.now().plusDays(1));
        atualizado.setPromotionEnd(LocalDate.now().plusDays(10));
        atualizado.setPromotionalPrice(1500);

        when(produtoRepository.findById("1"))
                .thenReturn(Optional.of(existente));

        produtoService.atualizarProduto("1", atualizado);

        ArgumentCaptor<Produto> captor = ArgumentCaptor.forClass(Produto.class);
        verify(produtoRepository).save(captor.capture());

        Produto salvo = captor.getValue();

        assertAll(
                () -> assertEquals(atualizado.getImagemUrl(), salvo.getImagemUrl()),
                () -> assertEquals(atualizado.getPrecoEmCentavos(), salvo.getPrecoEmCentavos()),
                () -> assertEquals(atualizado.getEstoque(), salvo.getEstoque()),
                () -> assertEquals(atualizado.getPromotionStart(), salvo.getPromotionStart()),
                () -> assertEquals(atualizado.getPromotionEnd(), salvo.getPromotionEnd()),
                () -> assertEquals(atualizado.getPromotionalPrice(), salvo.getPromotionalPrice())
        );

        // (Opcional, mas boa prática)
        verify(produtoRepository).findById("1");
        verifyNoMoreInteractions(produtoRepository);
    }

    @Test
    void atualizarProduto_quandoNaoExistir_deveLancarException() {
        Produto atualizado = novoProduto();
        when(produtoRepository.findById("inexistente")).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> produtoService.atualizarProduto("inexistente", atualizado));
        verify(produtoRepository, never()).save(any());
    }

    @Test
    void deletarProduto_quandoExistir_deveDeletarERetornarTrue() {
        Produto produto = novoProduto();
        when(produtoRepository.findById("1")).thenReturn(Optional.of(produto));
        doNothing().when(produtoRepository).delete(any(Produto.class));

        boolean resultado = produtoService.deletarProduto("1");

        assertTrue(resultado);
        verify(produtoRepository).delete(produto);
    }

    @Test
    void deletarProduto_quandoNaoExistir_deveRetornarFalse() {
        when(produtoRepository.findById("x")).thenReturn(Optional.empty());

        boolean resultado = produtoService.deletarProduto("x");

        assertFalse(resultado);
        verify(produtoRepository, never()).delete(any());
    }
}

