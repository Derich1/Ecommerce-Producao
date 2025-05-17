package br.com.derich.Venda.controller;


import br.com.derich.Venda.entity.Venda;
import br.com.derich.Venda.repository.IVendaRepository;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.net.Webhook;
import io.github.cdimascio.dotenv.Dotenv;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = {"https://voceperfumada.com.br", "https://www.voceperfumada.com.br"}, allowedHeaders = "*")
@RestController
@RequestMapping("/webhook")
public class WebHookController {

    Dotenv dotenv = Dotenv.load();
    private static final Logger logger = LoggerFactory.getLogger(WebHookController.class);

    @Autowired
    private IVendaRepository vendaRepository;

    private String endpointSecret = dotenv.get("STRIPE_WEBHOOK_SECRET");

    @PostMapping
    public ResponseEntity<String> handle(
            @RequestHeader("Stripe-Signature") String sig,
            @RequestBody String payload) {

        logger.info("Endpoint chamado com sucesso");
        try {
            Event event = Webhook.constructEvent(payload, sig, endpointSecret);
            String type = event.getType();

            // Extrai o objeto comum
            PaymentIntent intent = (PaymentIntent) event
                    .getDataObjectDeserializer()
                    .getObject()
                    .orElseThrow(() -> new RuntimeException("Não foi possível desserializar o PaymentIntent"));

            // Determina os novos valores com base no tipo de evento
            StatusPagamentoData dados = mapEventToStatus(type, intent.getId());

            // Atualiza a Venda em um único lugar
            Venda venda = vendaRepository
                    .findByIntentId(intent.getId())
                    .orElseThrow(() -> new RuntimeException("Venda não encontrada"));
            venda.setStatus(dados.statusGeral);
            venda.setStatusPagamento(dados.statusPagamento);
            venda.setMetodoPagamento(dados.metodoPagamento);
            vendaRepository.save(venda);

            return ResponseEntity.ok("");
        } catch (Exception e) {
            logger.error("Erro ao processar webhook Stripe", e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("");
        }
    }

    // Classe auxiliar para agrupar dados de atualização
    private static class StatusPagamentoData {
        final String statusGeral;
        final String statusPagamento;
        final String metodoPagamento;
        StatusPagamentoData(String geral, String pag, String metodo) {
            this.statusGeral = geral;
            this.statusPagamento = pag;
            this.metodoPagamento = metodo;
        }
    }

    // Mapeia event type para dados de status
    private StatusPagamentoData mapEventToStatus(String eventType, String intentId) {
        switch (eventType) {
            case "payment_intent.succeeded":
                return new StatusPagamentoData(
                        "Concluída",
                        "Aprovado",
                        "Cartão de crédito"
                );
            case "payment_intent.payment_failed":
                return new StatusPagamentoData(
                        "Concluída",
                        "Recusado",
                        "Cartão de crédito"
                );
            case "payment_intent.processing":
                return new StatusPagamentoData(
                        "Concluída",
                        "Processando",
                        "Cartão de crédito"
                );
            default:
                throw new RuntimeException("Evento não tratado: " + eventType);
        }
    }

}

