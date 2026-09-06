package br.com.derich.Cliente.controller;

import br.com.derich.Cliente.dto.*;
import br.com.derich.Cliente.entity.Cliente;
import br.com.derich.Cliente.service.ClienteService;
import br.com.derich.Cliente.service.JwtService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = {"https://voceperfumada.com.br", "https://www.voceperfumada.com.br"}, allowedHeaders = "*")
@RestController
@RequestMapping("/cliente")
public class ClienteController {

    private final ClienteService clienteService;

    private final JwtService jwtService;

    private static final Logger logger = LoggerFactory.getLogger(ClienteController.class);

    public ClienteController(ClienteService clienteService, JwtService jwtService) {
        this.clienteService = clienteService;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequestDTO loginRequest) {
        try {
            LoginResponseDTO response = clienteService.login(loginRequest);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(e.getMessage());
        } catch (RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(e.getMessage());
        }
    }

    @PostMapping("/loginAdmin")
    public ResponseEntity<?> loginAdmin(@RequestBody LoginRequestDTO loginRequest) {
        try {
            LoginResponseDTO response = clienteService.loginAdmin(loginRequest);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(e.getMessage());
        } catch (RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(e.getMessage());
        }
    }

    @PostMapping("/cadastrar")
    public ResponseEntity<?> cadastrarCliente(@RequestBody ClienteRequestDTO data) {

        try {
            Cliente cliente = clienteService.cadastrarCliente(data);

            // Gerar token JWT após o cadastro
            String token = jwtService.generateToken(cliente);

            // Retornar o token no JSON de resposta
            Map<String, String> response = new HashMap<>();
            response.put("message", "Cliente cadastrado com sucesso!");
	    response.put("token", token);
	    response.put("id", cliente.getId());
            response.put("nome", cliente.getName());
	    response.put("email", cliente.getEmail());
	    response.put("numeroDocumento", cliente.getNumeroDocumento());
	    response.put("telefone", cliente.getTelefone());
	    response.put("datanascimento", cliente.getDatanascimento());

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("status", HttpStatus.BAD_REQUEST.value());
            errorResponse.put("error", "Erro de validação");

            // Separa as mensagens de erro em um array
            String[] errorMessages = e.getMessage().split(", ");
            errorResponse.put("messages", errorMessages);

            return ResponseEntity.badRequest().body(errorResponse);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
            errorResponse.put("error", "Erro interno do servidor");
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @GetMapping("/perfil")
    public ResponseEntity<?> buscarDadosUsuario(@RequestHeader("Authorization") String token) {
        return clienteService.buscarDadosUsuario(token);
    }

    @PostMapping("/verify-password")
    public ResponseEntity<?> verificarSenha(@RequestBody SenhaRequestDTO request) {
        boolean isValid = clienteService.verifyPassword(request.senhaAtual());
        return ResponseEntity.ok(Collections.singletonMap("valid", isValid));
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> alterarSenha(@RequestBody MudarSenhaRequestDTO request) {
        boolean changed = clienteService.changePassword(request.senhaNova());
        if (changed) {
            return ResponseEntity.ok(Collections.singletonMap("message", "Senha alterada com sucesso!"));
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Collections.singletonMap("error", "Erro ao alterar senha."));
    }

    @PostMapping("/favoritos")
    public ResponseEntity<?> adicionarProdutoFavorito(@RequestBody FavoritoRequestDTO favoritoRequest) {
        clienteService.adicionarProdutoFavorito(favoritoRequest.email(), favoritoRequest.produtoId());
        return ResponseEntity.ok("Produto adicionado aos favoritos!");
    }

    @DeleteMapping("/favoritos")
    public ResponseEntity<?> removerFavorito(@RequestBody FavoritoRequestDTO favoritoRequest) {
        clienteService.removerProdutoFavorito(favoritoRequest.email(), favoritoRequest.produtoId());
        return ResponseEntity.ok("Produto removido dos favoritos");
    }

    @GetMapping("/favoritos")
    public ResponseEntity<?> listarFavoritos(@RequestHeader("Authorization") String token) {
        try {// Removendo "Bearer " do token
            String jwt = token.substring(7);
            logger.info("Token recebido: {}", token);
            // Extrai o e-mail do usuário autenticado
            String email = jwtService.extractEmail(jwt);

            // Busca os favoritos do usuário autenticado
            List<ProdutoDTO> favoritos = clienteService.listarProdutosFavoritos(email);

            return ResponseEntity.ok(favoritos);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(e.getMessage());
        }
    }

    @PostMapping("/admin/criar-admin")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Cliente> criarAdmin(@RequestBody @Valid AdminCreateDTO dto) throws Exception {
        Cliente admin = clienteService.criarAdmin(dto);
        return ResponseEntity.created(URI.create("/clientes/" + admin.getId())).body(admin);
    }


    @PostMapping("/esqueceuSenha")
    public ResponseEntity<String> esqueceuSenha(@RequestBody EmailDTO email){
        try {
            clienteService.esqueceuSenha(email);
            return ResponseEntity.ok("Código enviado com sucesso. Verifique seu e-mail.");
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (Exception ex) {
            logger.error("Erro ao enviar código de recuperação", ex);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erro ao processar a requisição" + ex.getMessage());
        }
    }

    @PostMapping("/validarCodigo")
    public ResponseEntity<?> validarCodigoEsqueceuSenha(@RequestBody ValidarCodigoRequestDTO validarCodigoRequestDTO){
        try {
            clienteService.validarCodigoEsqueceuSenha(validarCodigoRequestDTO);
            return ResponseEntity.ok("Código correto, pode alterar sua senha");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetarSenha(@RequestBody ResetarSenhaRequestDTO request) {
        try {
            clienteService.resetarSenha(request);
            return ResponseEntity.ok("Senha alterada com sucesso!");
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Ocorreu um erro ao tentar resetar sua senha" + e.getMessage());
        }
    }
}
