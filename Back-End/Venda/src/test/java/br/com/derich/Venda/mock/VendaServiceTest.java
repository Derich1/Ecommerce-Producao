package br.com.derich.Venda.mock;

import br.com.derich.DTO.ProdutoCompradoDTO;
import br.com.derich.DTO.VendaDTO;
import br.com.derich.Venda.entity.Venda;
import br.com.derich.Venda.processamento.IEtapaProcessamento;
import br.com.derich.Venda.repository.IFreteRepository;
import br.com.derich.Venda.repository.IVendaRepository;
import br.com.derich.Venda.service.ProdutoServiceClient;
import br.com.derich.Venda.service.VendaService;
import org.jetbrains.annotations.NotNull;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Testes unitários para VendaService cobrindo os métodos testáveis sem recursos externos.
 */
@ExtendWith(org.mockito.junit.jupiter.MockitoExtension.class)
class VendaServiceTest {

    @Mock
    private IVendaRepository vendaRepository;

    @Mock
    private ProdutoServiceClient produtoServiceClient;

    @Mock
    private WebClient webClient;

    @Mock
    private IEtapaProcessamento etapaMock;

    // lista de etapas (injetada)
    private List<IEtapaProcessamento> etapas;

    private VendaService vendaService;

    @BeforeEach
    void setup() {
        etapas = Collections.singletonList(etapaMock);
        vendaService = new VendaService(vendaRepository, etapas, produtoServiceClient, webClient);
    }

    @Test
    void salvarVenda(){

        // Precisa dizer ao mock o que ele deve retornar, porque por padrão ele não faz nada
        when(vendaRepository.save(any(Venda.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        VendaDTO vendaDTO = new VendaDTO();
        vendaDTO.setClienteId("teste-venda-1");
        vendaDTO.setTotal(10000L);
        vendaDTO.setStatus("Pendente");
        vendaDTO.setMetodoPagamento("credit_card");
        vendaDTO.setStatusPagamento("Pendente");
        vendaDTO.setEnderecoEntrega("13210-750");
        vendaDTO.setDataVenda("2026-02-08T12:34:56.789Z");
        vendaDTO.setEmailCliente("derich.rosario22@gmail.com");
        vendaDTO.setStatusEtiqueta("Pendente");

        VendaDTO.ProdutoCompradoDTO produtoDTO = new VendaDTO.ProdutoCompradoDTO();
        produtoDTO.setProdutoId("p-1");
        produtoDTO.setQuantidade(2);
        produtoDTO.setNome("Camiseta");
        produtoDTO.setPrecoUnitario(59.90d); // conforme seu DTO
        produtoDTO.setImagemUrl(List.of("img.jpg"));
        produtoDTO.setWeight(1.2d);

        vendaDTO.setProdutos(List.of(produtoDTO));

        ArgumentCaptor<Venda> vendaCaptor = ArgumentCaptor.forClass(Venda.class);

        vendaService.salvarVenda(vendaDTO);

        verify(vendaRepository, times(1)).save(vendaCaptor.capture());

        Venda vendaEnviada = vendaCaptor.getValue();

        assertEquals("teste-venda-1", vendaEnviada.getClienteId());

        BigDecimal esperado = new BigDecimal("100.00");
        assertEquals(0, esperado.compareTo(vendaEnviada.getTotal()), "Total esperado 100.00");

        assertEquals("Pendente", vendaEnviada.getStatus());
        assertEquals("credit_card", vendaEnviada.getMetodoPagamento());
        assertEquals("Pendente", vendaEnviada.getStatusPagamento());
        assertEquals("13210-750", vendaEnviada.getEnderecoEntrega());
        assertEquals("2026-02-08T12:34:56.789Z", vendaEnviada.getDataVenda());
        assertEquals("derich.rosario22@gmail.com", vendaEnviada.getEmailCliente());
        assertEquals("Pendente", vendaEnviada.getStatusEtiqueta());

        assertNotNull(vendaEnviada.getProdutos());
        assertEquals(1, vendaEnviada.getProdutos().size());

        Venda.ProdutoComprado produtoEnviado = vendaEnviada.getProdutos().getFirst();
        assertEquals("p-1", produtoEnviado.getProdutoId());
        assertEquals(2, produtoEnviado.getQuantidade());
        assertEquals("Camiseta", produtoEnviado.getNome());
        assertEquals(59.90d, produtoEnviado.getPrecoUnitario(), 1e-6);
        assertEquals(List.of("img.jpg"), produtoEnviado.getImagemUrl());
        assertEquals(1.2d, produtoEnviado.getWeight(), 1e-6);
    }

    /*
    public PaymentResponseDTO processarPagamento(PagamentoCartaoRequestDTO pagamentoCartaoRequestDTO) throws Exception {

        try {
            MercadoPagoConfig.setAccessToken(mercadoPagoAccessToken);
            Map<String, String> customHeaders = new HashMap<>();
            customHeaders.put("x-idempotency-key", pagamentoCartaoRequestDTO.deviceId());
            customHeaders.put("x-device-session-id", pagamentoCartaoRequestDTO.deviceId());

            MPRequestOptions requestOptions = MPRequestOptions.builder()
                    .customHeaders(customHeaders)
                    .build();

            PaymentClient paymentClient = new PaymentClient();

            List<PaymentItemRequest> items = new ArrayList<>();
            for (ItemDTO itemDTO : pagamentoCartaoRequestDTO.items()) {
                PaymentItemRequest item = PaymentItemRequest.builder()
                        .id(itemDTO.id())
                        .title(itemDTO.title())
                        .description(itemDTO.description())
                        .quantity(itemDTO.quantity())
                        .unitPrice(itemDTO.unitaryValue().divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP))
                        .build();
                items.add(item);
            }

            PaymentAdditionalInfoPayerRequest payerInfo = PaymentAdditionalInfoPayerRequest.builder()
                    .firstName(pagamentoCartaoRequestDTO.payer().firstName())
                    .lastName(pagamentoCartaoRequestDTO.payer().lastName())
                    .build();

            PaymentAdditionalInfoRequest additionalInfo = PaymentAdditionalInfoRequest.builder()
                    .items(items)
                    .payer(payerInfo)
                    .build();

            PaymentCreateRequest paymentCreateRequest = PaymentCreateRequest.builder()
                    .transactionAmount(pagamentoCartaoRequestDTO.transactionAmount())
                    .externalReference(pagamentoCartaoRequestDTO.vendaId())
                    .token(pagamentoCartaoRequestDTO.token())
                    .description(pagamentoCartaoRequestDTO.productDescription())
                    .installments(pagamentoCartaoRequestDTO.installments())
                    .paymentMethodId(pagamentoCartaoRequestDTO.paymentMethodId())
                    .statementDescriptor(pagamentoCartaoRequestDTO.productDescription())
                    .additionalInfo(additionalInfo)
                    .payer(PaymentPayerRequest.builder()
                            .firstName(pagamentoCartaoRequestDTO.payer().firstName())
                            .lastName(pagamentoCartaoRequestDTO.payer().lastName())
                            .email(pagamentoCartaoRequestDTO.payer().email())
                            .identification(IdentificationRequest.builder()
                                    .type(pagamentoCartaoRequestDTO.payer().identification().type())
                                    .number(pagamentoCartaoRequestDTO.payer().identification().number())
                                    .build())
                            .build())
                    .build();

            String jsonPayload = mapper.writeValueAsString(paymentCreateRequest);
            logger.info(">>> MERCADO PAGO REQUEST JSON:\n" + jsonPayload);
            Payment createdPayment = paymentClient.create(paymentCreateRequest, requestOptions);
            Long paymentId = createdPayment.getId();

            Venda venda = vendaRepository.findById(pagamentoCartaoRequestDTO.vendaId())
                    .orElseThrow(() -> new RuntimeException("Venda não encontrada"));

            venda.setStatus("Aprovado");
            venda.setPagamentoId(paymentId);
            venda.setMetodoPagamento(pagamentoCartaoRequestDTO.payment_type_id());
            venda.setStatusPagamento(createdPayment.getStatus());
            venda.setInstallments(pagamentoCartaoRequestDTO.installments());
            venda.setTotal(pagamentoCartaoRequestDTO.transactionAmount());
            vendaRepository.save(venda);

            return new PaymentResponseDTO(
                    createdPayment.getId(),
                    String.valueOf(createdPayment.getStatus()),
                    createdPayment.getStatusDetail());
        } catch (MPApiException apiException) {
            throw new RuntimeException(apiException.getApiResponse().getContent());
        } catch (MPException exception) {
            throw new RuntimeException(exception.getMessage());
        }
    }
     */

    @Test
    void atualizarVenda_quandoExiste_deveAtualizarCamposESalvar() {
        // Arrange
        String vendaId = "v-123";
        // mock da venda existente
        Venda vendaMock = mock(Venda.class);

        // Mock do DTO de entrada (não precisa conhecer implementação concreta)
        VendaDTO vendaDTO = mock(VendaDTO.class);
        when(vendaDTO.getMetodoPagamento()).thenReturn("Cartao");
        when(vendaDTO.getStatusPagamento()).thenReturn("Aprovado");
        when(vendaDTO.getEnderecoEntrega()).thenReturn("Rua Teste, 123");

        when(vendaRepository.findById(vendaId)).thenReturn(Optional.of(vendaMock));
        when(vendaRepository.save(any())).thenReturn(vendaMock);

        // Act
        Venda resultado = vendaService.atualizarVenda(vendaId, vendaDTO);

        // Assert
        // Verifica que os setters do objeto venda foram chamados com os valores do DTO
        verify(vendaMock).setMetodoPagamento("Cartao");
        verify(vendaMock).setStatusPagamento("Aprovado");
        verify(vendaMock).setEnderecoEntrega("Rua Teste, 123");

        // Verifica que salvou a venda
        verify(vendaRepository).save(vendaMock);

        // O metodo retorna o objeto salvo (conforme implementação)
        assertSame(vendaMock, resultado);
    }

    @Test
    void atualizarVenda_quandoNaoExiste_deveLancarRuntimeException() {
        // Arrange
        String vendaId = "inexistente";
        VendaDTO vendaDTO = mock(VendaDTO.class);

        when(vendaRepository.findById(vendaId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(RuntimeException.class, () -> vendaService.atualizarVenda(vendaId, vendaDTO));
        verify(vendaRepository, never()).save(any());
    }

    @Test
    void verificarStatusPagamento_quandoHaVendas_deveProcessarChamarEtapasEAjustarEstoque() throws Exception {
        // Arrange
        // Mock da venda com produtos
        Venda vendaMock = mock(Venda.class);
        when(vendaMock.getId()).thenReturn("v-100");

        // Mock do produto comprado (inner class)
        Venda.ProdutoComprado produtoComprado = mock(Venda.ProdutoComprado.class);
        when(produtoComprado.getProdutoId()).thenReturn("p-1");
        when(produtoComprado.getQuantidade()).thenReturn(2);

        when(vendaMock.getProdutos()).thenReturn(Collections.singletonList(produtoComprado));

        // Repositório retorna 1 venda com statusPagamento "Aprovado" e statusEtiqueta "Pendente"
        when(vendaRepository.findByStatusPagamentoAndStatusEtiqueta("Aprovado", "Pendente"))
                .thenReturn(Collections.singletonList(vendaMock));

        // Act
        vendaService.verificarStatusPagamento();

        // Assert
        // A etapa deve ter sido executada com a venda
        verify(etapaMock).executar(vendaMock);

        // Depois do processamento, o serviço deve tentar atualizar o estoque do produto
        verify(produtoServiceClient).atualizarEstoque("p-1", 2);

        // Deve ter salvo a venda (atualizarStatus chama vendaRepository.save)
        verify(vendaRepository).save(vendaMock);
    }

    @Test
    void verificarStatusPagamento_quandoNaoHaVendas_naoFazNada() {
        // Arrange
        when(vendaRepository.findByStatusPagamentoAndStatusEtiqueta("Aprovado", "Pendente"))
                .thenReturn(Collections.emptyList());

        // Act
        vendaService.verificarStatusPagamento();

        // Assert
        verifyNoInteractions(etapaMock);
        verifyNoInteractions(produtoServiceClient);
        verify(vendaRepository).findByStatusPagamentoAndStatusEtiqueta("Aprovado", "Pendente");
    }
}
