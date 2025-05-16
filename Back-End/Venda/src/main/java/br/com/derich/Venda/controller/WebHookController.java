package br.com.derich.Venda.controller;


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

import java.util.Map;

// Endpoint que recebe as notificações do mercado pago em relação ao status da venda
@RestController
@RequestMapping("/webhook")
public class WebHookController {

    Dotenv dotenv = Dotenv.load();
    private static final Logger logger = LoggerFactory.getLogger(WebHookController.class);

    @Autowired
    private IVendaRepository vendaRepository;

    private String endpointSecret = dotenv.get("endpoint");

    @PostMapping
    public ResponseEntity<String> handle(@RequestHeader("Stripe-Signature") String sig, @RequestBody String payload) {
        try {
            Event event = Webhook.constructEvent(payload, sig, endpointSecret);
            if ("payment_intent.succeeded".equals(event.getType())) {
                PaymentIntent intent = (PaymentIntent) event.getDataObjectDeserializer()
                        .getObject().orElseThrow();
                // lógica pós-pagamento: salvar em banco, enviar e-mail, etc.
            }
            return ResponseEntity.ok("");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("");
        }
    }
}

