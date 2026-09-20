package br.com.derich.Cliente.controller;

import br.com.derich.Cliente.dto.*;
import br.com.derich.Cliente.entity.Cliente;
import br.com.derich.Cliente.service.ClienteService;
import br.com.derich.Cliente.service.JwtService;
import jakarta.mail.MessagingException;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.UnsupportedEncodingException;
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
        LoginResponseDTO response = clienteService.login(loginRequest);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/loginAdmin")
    public ResponseEntity<?> loginAdmin(@RequestBody LoginRequestDTO loginRequest) {
        LoginResponseDTO response = clienteService.loginAdmin(loginRequest);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/cadastrar")
    public ResponseEntity<ClientCreatedResponseDto> cadastrarCliente(@RequestBody ClienteRequestDTO data) {
        ClientCreatedResponseDto cliente = clienteService.cadastrarCliente(data);
        return ResponseEntity.status(HttpStatus.CREATED).body(cliente);
    }

    @GetMapping("/perfil")
    public ResponseEntity<ClienteResponseDTO> buscarDadosUsuario(@RequestHeader("Authorization") String token) {
        return ResponseEntity.ok(clienteService.buscarDadosUsuario(token));
    }

    @PostMapping("/verify-password")
    public ResponseEntity<Map<String, Boolean>> verificarSenha(@RequestBody SenhaRequestDTO request) {
        boolean isValid = clienteService.verifyPassword(request.senhaAtual());
        return ResponseEntity.ok(Collections.singletonMap("valid", isValid));
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> alterarSenha(@RequestBody MudarSenhaRequestDTO request) {
        boolean changed = clienteService.changePassword(request.senhaNova());
        if (changed) {
            return ResponseEntity.ok(Collections.singletonMap("message", "Senha alterada com sucesso!"));
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Collections.singletonMap("error", "Erro ao alterar senha."));
    }

    @PostMapping("/favoritos")
    public ResponseEntity<String> adicionarProdutoFavorito(@RequestBody FavoritoRequestDTO favoritoRequest) {
        clienteService.adicionarProdutoFavorito(favoritoRequest.email(), favoritoRequest.produtoId());
        return ResponseEntity.ok("Produto adicionado aos favoritos!");
    }

    @DeleteMapping("/favoritos")
    public ResponseEntity<String> removerFavorito(@RequestBody FavoritoRequestDTO favoritoRequest) {
        clienteService.removerProdutoFavorito(favoritoRequest.email(), favoritoRequest.produtoId());
        return ResponseEntity.ok("Produto removido dos favoritos");
    }

    @GetMapping("/favoritos")
    public ResponseEntity<List<ProdutoDTO>> listarFavoritos(@RequestHeader("Authorization") String token) {
        String jwt = token.substring(7);
        logger.info("Token recebido: {}", token);
        // Extrai o e-mail do usuário autenticado
        String email = jwtService.extractEmail(jwt);

        // Busca os favoritos do usuário autenticado
        List<ProdutoDTO> favoritos = clienteService.listarProdutosFavoritos(email);

        return ResponseEntity.ok(favoritos);
    }

    @PostMapping("/admin/criar-admin")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Cliente> criarAdmin(@RequestBody @Valid AdminCreateDTO dto) throws Exception {
        Cliente admin = clienteService.criarAdmin(dto);
        return ResponseEntity.created(URI.create("/clientes/" + admin.getId())).body(admin);
    }

    @PostMapping("/esqueceuSenha")
    public ResponseEntity<String> esqueceuSenha(@RequestBody EmailDTO email) throws MessagingException, UnsupportedEncodingException {
        clienteService.esqueceuSenha(email);
        return ResponseEntity.ok("Código enviado com sucesso. Verifique seu e-mail.");
    }

    @PostMapping("/validarCodigo")
    public ResponseEntity<String> validarCodigoEsqueceuSenha(@RequestBody ValidarCodigoRequestDTO validarCodigoRequestDTO) {
        clienteService.validarCodigoEsqueceuSenha(validarCodigoRequestDTO);
        return ResponseEntity.ok("Código correto, pode alterar sua senha");
    }

    @PostMapping("/reset-password")
    public ResponseEntity<String> resetarSenha(@RequestBody ResetarSenhaRequestDTO request) {
        clienteService.resetarSenha(request);
        return ResponseEntity.ok("Senha alterada com sucesso!");
    }
}
