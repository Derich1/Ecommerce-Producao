package br.com.derich.Venda.mock;

import br.com.derich.DTO.ProdutoCompradoDTO;
import br.com.derich.DTO.VendaDTO;
import br.com.derich.Venda.DTO.*;
import br.com.derich.Venda.DTO.melhorenvio.EntregaRequest;
import br.com.derich.Venda.DTO.melhorenvio.FreteRequest;
import br.com.derich.Venda.DTO.melhorenvio.VolumeDTO;
import br.com.derich.Venda.entity.Frete;
import br.com.derich.Venda.entity.Venda;
import br.com.derich.Venda.processamento.IEtapaProcessamento;
import br.com.derich.Venda.repository.IFreteRepository;
import br.com.derich.Venda.repository.IVendaRepository;
import br.com.derich.Venda.service.ProdutoServiceClient;
import br.com.derich.Venda.service.VendaService;
import br.com.derich.Venda.DTO.melhorenvio.Package;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mercadopago.MercadoPagoConfig;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.core.MPRequestOptions;
import com.mercadopago.exceptions.MPApiException;
import com.mercadopago.exceptions.MPException;
import com.mercadopago.resources.payment.Payment;
import org.jetbrains.annotations.NotNull;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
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
    private IFreteRepository freteRepository;

    @Mock
    private IEtapaProcessamento etapaMock;

    // lista de etapas (injetada)
    private List<IEtapaProcessamento> etapas;

    private VendaService vendaService;

    @BeforeEach
    void setup() {
        etapas = Collections.singletonList(etapaMock);
        vendaService = new VendaService(vendaRepository, etapas, produtoServiceClient, freteRepository);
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

    @Test
    void processarPagamento() {
        //Se vendaRepository.findById é chamado
        //Se vendaRepository.save é chamado
        //Se o status da venda vira "Aprovado"
        //Se o pagamentoId é salvo corretamente
        //Se o PaymentResponseDTO contém os dados esperados

        // Preparar Venda existente
        String vendaId = UUID.randomUUID().toString();
        Venda existingVenda = new Venda();
        existingVenda.setId(vendaId);
        when(vendaRepository.findById(vendaId)).thenReturn(Optional.of(existingVenda));
        when(vendaRepository.save(any(Venda.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Montar PagamentoCartaoRequestDTO como mock e seus subobjetos
        PagamentoCartaoRequestDTO request = mock(PagamentoCartaoRequestDTO.class);
        when(request.deviceId()).thenReturn("device-123");
        when(request.vendaId()).thenReturn(vendaId);
        when(request.token()).thenReturn("card-token-abc");
        when(request.transactionAmount()).thenReturn(new BigDecimal("123.45"));
        when(request.installments()).thenReturn(1);
        when(request.paymentMethodId()).thenReturn("visa");
        when(request.payment_type_id()).thenReturn("credit_card");
        when(request.productDescription()).thenReturn("Produto Teste");

        // Items
        ItemDTO item = mock(ItemDTO.class);
        when(item.id()).thenReturn("it-1");
        when(item.title()).thenReturn("Item 1");
        when(item.description()).thenReturn("Descrição");
        when(item.quantity()).thenReturn(1);
        // unitaryValue vem em centavos no seu código: ex: 1000 -> R$10.00; use BigDecimal de centavos
        when(item.unitaryValue()).thenReturn(new BigDecimal("1000"));
        when(request.items()).thenReturn(List.of(item));

        // Payer e identification
        PayerIdentificationDTO idDto = mock(PayerIdentificationDTO.class);
        when(idDto.type()).thenReturn("CPF");
        when(idDto.number()).thenReturn("12345678901");

        PayerDTO payer = mock(PayerDTO.class);
        when(payer.firstName()).thenReturn("Joao");
        when(payer.lastName()).thenReturn("Silva");
        when(payer.email()).thenReturn("joao@example.com");
        when(payer.identification()).thenReturn(idDto);
        when(request.payer()).thenReturn(payer);

        // Mock do Payment retornado pelo SDK
        Payment createdPayment = mock(Payment.class);
        when(createdPayment.getId()).thenReturn(123L);
        when(createdPayment.getStatus()).thenReturn("approved");
        when(createdPayment.getStatusDetail()).thenReturn("accredited");

        // Mock estático do MercadoPagoConfig (evita efeitos colaterais)
        try (MockedStatic<MercadoPagoConfig> mpConfig = mockStatic(MercadoPagoConfig.class)) {
            mpConfig.when(() -> MercadoPagoConfig.setAccessToken(anyString())).thenAnswer(inv -> null);

            // Mock da construção de PaymentClient para interceptar 'new PaymentClient()'
            try (MockedConstruction<PaymentClient> mocked = mockConstruction(PaymentClient.class,
                    (mock, context) -> {
                        // quando create(...) for chamado, retorna nosso createdPayment
                        when(mock.create(any(), any(MPRequestOptions.class))).thenReturn(createdPayment);
                    })) {

                // Executa o método sob teste
                PaymentResponseDTO response = vendaService.processarPagamento(request);

                // Verificações do DTO de resposta
                assertNotNull(response);
                assertEquals(123L, response.id());
                assertEquals(String.valueOf("approved"), response.status());
                assertEquals("accredited", response.detail());

                // Captura Venda salva e verifica campos atualizados
                // (aqui usamos verify e um ArgumentCaptor para inspecionar o objeto salvo)
                @SuppressWarnings("unchecked")
                ArgumentCaptor<Venda> vendaCaptor = ArgumentCaptor.forClass(Venda.class);
                verify(vendaRepository).save(vendaCaptor.capture());
                Venda saved = vendaCaptor.getValue();

                assertEquals("Aprovado", saved.getStatus());
                assertEquals(Long.valueOf(123L), saved.getPagamentoId());
                assertEquals("credit_card", saved.getMetodoPagamento());
                assertEquals("approved", saved.getStatusPagamento());
                assertEquals(request.installments(), saved.getInstallments());
                assertEquals(request.transactionAmount(), saved.getTotal());
            } catch (Exception e) {
                throw new RuntimeException(e);
            }
        }
    }

    @Test
    void pix_deveCriarPagamentoPix_eAtualizarVenda() throws MPException, MPApiException {
        // Arrange
        String vendaId = UUID.randomUUID().toString();

        // Venda existente no repositório
        Venda vendaExistente = new Venda();
        vendaExistente.setId(vendaId);
        when(vendaRepository.findById(vendaId)).thenReturn(Optional.of(vendaExistente));
        when(vendaRepository.save(any(Venda.class))).thenAnswer(inv -> inv.getArgument(0));

        // Mock do request e sub-objetos
        PaymentPixRequestDTO request = mock(PaymentPixRequestDTO.class);
        PayerDTO payer = mock(PayerDTO.class);
        PayerIdentificationDTO identification = mock(PayerIdentificationDTO.class);

        BigDecimal transactionAmount = new BigDecimal("250.00"); // R$250.00
        LocalDateTime expiration = LocalDateTime.now().plusDays(1);

        when(request.vendaId()).thenReturn(vendaId);
        when(request.transactionAmount()).thenReturn(transactionAmount);
        when(request.description()).thenReturn("Pagamento via PIX - Pedido " + vendaId);
        when(request.dateOfExpiration()).thenReturn(expiration);
        when(request.payer()).thenReturn(payer);

        when(payer.email()).thenReturn("cliente@example.com");
        when(payer.firstName()).thenReturn("Joao");
        when(payer.identification()).thenReturn(identification);
        when(identification.type()).thenReturn("CPF");
        when(identification.number()).thenReturn("12345678901");

        // Mock do Payment retornado pelo SDK
        Payment createdPayment = mock(Payment.class);
        when(createdPayment.getStatus()).thenReturn("approved");

        // Intercepta MercadoPagoConfig.setAccessToken e a construção de PaymentClient
        try (MockedStatic<MercadoPagoConfig> mpConfig = mockStatic(MercadoPagoConfig.class)) {
            mpConfig.when(() -> MercadoPagoConfig.setAccessToken(anyString())).thenAnswer(inv -> null);

            try (MockedConstruction<PaymentClient> mocked = mockConstruction(PaymentClient.class,
                    (mockClient, context) -> {
                        // quando create(...) for chamado, retorna nosso createdPayment
                        when(mockClient.create(any(), any(MPRequestOptions.class))).thenReturn(createdPayment);
                    })) {

                // Act
                Payment result = vendaService.pix(request);

                // Assert - retornou o payment vindo do client
                assertSame(createdPayment, result);

                // Captura venda salva e verifica campos atualizados
                ArgumentCaptor<Venda> vendaCaptor = ArgumentCaptor.forClass(Venda.class);
                verify(vendaRepository).save(vendaCaptor.capture());
                Venda saved = vendaCaptor.getValue();

                assertEquals(0, transactionAmount.compareTo(saved.getTotal()), "Total deve ser igual ao transactionAmount");
                assertEquals("Aprovado", saved.getStatus(), "Status deve ser 'Aprovado'");
                assertEquals("Pix", saved.getMetodoPagamento(), "MetodoPagamento deve ser 'Pix'");
                assertEquals("approved", saved.getStatusPagamento(), "StatusPagamento deve vir do Payment");

                // Verifica que o PaymentClient.create(...) foi invocado
                // (o mockConstruction cuida do mock, mas podemos checar se houve pelo número de construções)
                assertEquals(1, mocked.constructed().size(), "PaymentClient deve ter sido instanciado uma vez");
            }
        }
    }


    @Test
    void calcularFrete_deveRetornarCorpoResposta_quandoApiRetornaSucesso() throws Exception {

        // Preenche campos privados via reflexão (funciona mesmo sem setters)
        // Serve para inicializar campos que não são injetados via construtor
        ReflectionTestUtils.setField(vendaService, "tokenMelhorEnvio", "token-de-teste-123");
        ReflectionTestUtils.setField(vendaService, "nomeAplicacao", "MinhaApp/");
        ReflectionTestUtils.setField(vendaService, "emailParaContato", "contato@exemplo.com");
        ReflectionTestUtils.setField(vendaService, "fromPostalCode", "20040002");

        FreteRequest freteRequest = mock(FreteRequest.class);
        Package pacote = mock(Package.class);

        when(freteRequest.toPostalCode()).thenReturn("01001000");
        when(freteRequest.pacote()).thenReturn(pacote);

        when(pacote.height()).thenReturn(10d);
        when(pacote.width()).thenReturn(20d);
        when(pacote.length()).thenReturn(30d);
        when(pacote.weight()).thenReturn(2.5);

        // Mock estático de HttpClient.newHttpClient()
        try (MockedStatic<HttpClient> httpClientStatic = mockStatic(HttpClient.class)) {
            HttpClient mockClient = mock(HttpClient.class);
            httpClientStatic.when(HttpClient::newHttpClient).thenReturn(mockClient);

            // Mock do HttpResponse<String>
            @SuppressWarnings("unchecked")
            HttpResponse<String> mockResponse = (HttpResponse<String>) mock(HttpResponse.class);
            when(mockResponse.body()).thenReturn("{\"success\":true, \"preco\": 12.34}");

            // Quando enviar qualquer HttpRequest e qualquer BodyHandler, retorna o mockResponse
            when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                    .thenReturn(mockResponse);

            // --- Act ---
            String resposta = vendaService.calcularFrete(freteRequest);

            // --- Assert ---
            assertEquals("{\"success\":true, \"preco\": 12.34}", resposta);

            // Verifica que foi chamado send(...) uma vez
            verify(mockClient, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
        }
    }

    @Test
    void inserirFretesNoCarrinhoMelhorEnvio_deveEnviarRequest_eSalvarFrete() throws Exception {
        // Arrange
        String vendaId = UUID.randomUUID().toString();

        // Mock do dotenv para os dados do remetente
        io.github.cdimascio.dotenv.Dotenv mockDotenv = mock(io.github.cdimascio.dotenv.Dotenv.class);
        when(mockDotenv.get("POSTAL_CODE")).thenReturn("20040002");
        when(mockDotenv.get("NAME")).thenReturn("Remetente Teste");
        when(mockDotenv.get("ADDRESS")).thenReturn("Av Teste, 123");
        when(mockDotenv.get("NUMBER")).thenReturn("123");
        when(mockDotenv.get("DISTRICT")).thenReturn("Bairro");
        when(mockDotenv.get("CITY")).thenReturn("Cidade");
        when(mockDotenv.get("DOCUMENT")).thenReturn("12345678900");
        when(mockDotenv.get("PHONE")).thenReturn("11999999999");

        // Inject mocks / valores privados no service
        ReflectionTestUtils.setField(vendaService, "dotenv", mockDotenv);
        ReflectionTestUtils.setField(vendaService, "tokenMelhorEnvio", "token-de-teste-xyz");
        ReflectionTestUtils.setField(vendaService, "nomeAplicacao", "MinhaApp/");
        ReflectionTestUtils.setField(vendaService, "emailParaContato", "contato@exemplo.com");

        // Criar mocks das repositories que são campos privados
        IFreteRepository mockFreteRepository = mock(IFreteRepository.class);
        ReflectionTestUtils.setField(vendaService, "freteRepository", mockFreteRepository);

        // Mock da Venda existente no repositório
        Venda vendaExistente = new Venda();
        vendaExistente.setId(vendaId);
        vendaExistente.setEmailCliente("cliente@example.com");
        when(vendaRepository.findById(vendaId)).thenReturn(Optional.of(vendaExistente));
        when(vendaRepository.save(any(Venda.class))).thenAnswer(inv -> inv.getArgument(0));
        when(mockFreteRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        // Mock do EntregaRequest e VolumeDTO
        EntregaRequest entregaRequest = mock(EntregaRequest.class);
        VolumeDTO volume = mock(VolumeDTO.class);

        when(entregaRequest.vendaId()).thenReturn(vendaId);
        when(entregaRequest.toPostalCode()).thenReturn("01001000");
        when(entregaRequest.toName()).thenReturn("Destinatario Teste");
        when(entregaRequest.toAddress()).thenReturn("Rua Destino, 1");
        when(entregaRequest.toNumber()).thenReturn(1);
        when(entregaRequest.toDistrict()).thenReturn("BairroDestino");
        when(entregaRequest.toCity()).thenReturn("CidadeDestino");
        when(entregaRequest.toDocument()).thenReturn("98765432100");
        when(entregaRequest.toComplemento()).thenReturn("Apto 101");
        when(entregaRequest.toPhone()).thenReturn("21988888888");
        when(entregaRequest.receipt()).thenReturn(false);
        when(entregaRequest.ownHand()).thenReturn(false);
        when(entregaRequest.reverse()).thenReturn(false);
        when(entregaRequest.nonCommercial()).thenReturn(false);
        when(entregaRequest.insuranceValue()).thenReturn(0d);
        when(entregaRequest.service()).thenReturn(1);

        // Produtos (listas)
        when(entregaRequest.productName()).thenReturn(List.of("Produto A"));
        when(entregaRequest.productQuantity()).thenReturn(List.of(1));
        when(entregaRequest.productUnitaryValue()).thenReturn(List.of(1000d)); // centavos como string

        // Volume
        when(entregaRequest.volume()).thenReturn(volume);
        when(volume.height()).thenReturn(10d);
        when(volume.width()).thenReturn(20d);
        when(volume.length()).thenReturn(30d);
        when(volume.weight()).thenReturn(2.5);

        // Mock estático de HttpClient.newHttpClient()
        try (MockedStatic<HttpClient> httpClientStatic = mockStatic(HttpClient.class)) {
            HttpClient mockClient = mock(HttpClient.class);
            httpClientStatic.when(HttpClient::newHttpClient).thenReturn(mockClient);

            // Mock do HttpResponse<String> com o JSON esperado pela sua implementação
            @SuppressWarnings("unchecked")
            HttpResponse<String> mockResponse = (HttpResponse<String>) mock(HttpResponse.class);
            String respostaJson = "{\"id\":\"etag-123\",\"protocol\":\"prot-456\"}";
            when(mockResponse.body()).thenReturn(respostaJson);

            // Quando enviar qualquer HttpRequest e qualquer BodyHandler, retorna o mockResponse
            when(mockClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                    .thenReturn(mockResponse);

            // Act
            String responseBody = vendaService.inserirFretesNoCarrinhoMelhorEnvio(entregaRequest);

            // Assert - retorno da API
            assertEquals(respostaJson, responseBody);

            // Verifica que a venda foi buscada e salva com idEtiqueta atualizado
            verify(vendaRepository).findById(vendaId);
            ArgumentCaptor<Venda> vendaCaptor = ArgumentCaptor.forClass(Venda.class);
            verify(vendaRepository).save(vendaCaptor.capture());
            Venda savedVenda = vendaCaptor.getValue();
            assertEquals("etag-123", savedVenda.getIdEtiqueta());

            // Verifica que o frete foi salvo no repositório de fretes com os dados esperados
            ArgumentCaptor<Frete> freteCaptor = ArgumentCaptor.forClass(Frete.class);
            verify(mockFreteRepository).save(freteCaptor.capture());
            Frete savedFrete = freteCaptor.getValue();

            assertEquals(vendaId, savedFrete.getVendaId());
            assertEquals("etag-123", savedFrete.getIdEtiqueta());
            assertEquals("prot-456", savedFrete.getCodigoEnvio());
            assertEquals("cliente@example.com", savedFrete.getEmailCliente());

            // Verifica que o pacote corresponde ao volume enviado
            Package pacote = savedFrete.getPacote();
            assertNotNull(pacote);
            assertEquals(10, pacote.height());
            assertEquals(20, pacote.width());
            assertEquals(30, pacote.length());
            assertEquals(2.5, pacote.weight(), 1e-6);

            // Verifica lista de produtos do frete
            assertNotNull(savedFrete.getProdutos());
            assertEquals(1, savedFrete.getProdutos().size());
            assertEquals("Produto A", savedFrete.getProdutos().getFirst().getNome());
            assertEquals(1, savedFrete.getProdutos().getFirst().getQuantidade());

            // Verifica que o HttpClient.send foi chamado exatamente 1 vez
            verify(mockClient, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
        }
    }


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

        // Com assertSame: Está garantido que o serviço não criou um objeto novo sem necessidade.
        // Ele pegou o objeto que veio do banco, modificou a instância original e a retornou.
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
