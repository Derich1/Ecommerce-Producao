package br.com.derich.Cliente.service;

import br.com.derich.Cliente.dto.*;
import br.com.derich.Cliente.entity.Cliente;
import br.com.derich.Cliente.entity.CodigoRecuperacao;
import br.com.derich.Cliente.exceptions.EmailCadastradoException;
import br.com.derich.Cliente.exceptions.SenhaIncorretaException;
import br.com.derich.Cliente.exceptions.UsuarioNaoEncontradoException;
import br.com.derich.Cliente.mapper.ClienteMapper;
import br.com.derich.Cliente.repository.IClienteRepository;
import br.com.derich.Cliente.repository.ICodigoRecuperacaoRepository;
import br.com.derich.Cliente.util.UtilService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.io.UnsupportedEncodingException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ClienteService {

    private final IClienteRepository clienteRepository;

    private final PasswordEncoder passwordEncoder;

    private final JwtService jwtService;

    // Serve para fazer chamadas para o microsserviço de produto
    private final RestTemplate restTemplate;

    private final JavaMailSender emailSender;

    private final UtilService utilService;

    private final ICodigoRecuperacaoRepository codigoRecuperacaoRepository;

    private final ClienteMapper mapper;

    private static final Logger logger = LoggerFactory.getLogger(ClienteService.class);

    // Usando Spring Cloud ou LoadBalancer não precisa especificar a porta
    private final String produtoServiceUrl = "http://produto:8082/produto/";

    public ClienteService(IClienteRepository clienteRepository, PasswordEncoder passwordEncoder, JwtService jwtService, RestTemplate restTemplate, JavaMailSender emailSender, UtilService utilService, ICodigoRecuperacaoRepository codigoRecuperacaoRepository, ClienteMapper mapper) {
        this.clienteRepository = clienteRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.restTemplate = restTemplate;
        this.emailSender = emailSender;
        this.utilService = utilService;
        this.codigoRecuperacaoRepository = codigoRecuperacaoRepository;
        this.mapper = mapper;
    }

    public LoginResponseDTO login(LoginRequestDTO loginRequest) {

        Cliente cliente = clienteRepository.findByEmail(loginRequest.email())
                .orElseThrow(() -> new UsuarioNaoEncontradoException("Usuário não encontrado"));

        if (!passwordEncoder.matches(loginRequest.senha(), cliente.getPassword())) {
            throw new SenhaIncorretaException("Senha incorreta.");
        }

        String token = jwtService.generateToken(cliente);

        return new LoginResponseDTO(cliente.getId(),
                cliente.getName(),
                cliente.getEmail(),
                token,                          // Token na posição correta
                cliente.getNumeroDocumento(),
                cliente.getTelefone(),
                cliente.getDatanascimento());
    }

    public LoginResponseDTO loginAdmin(LoginRequestDTO loginRequest) {

        Cliente cliente = clienteRepository.findByEmail(loginRequest.email())
                .orElseThrow(() -> new UsuarioNaoEncontradoException("Usuário não encontrado"));

        if (!passwordEncoder.matches(loginRequest.senha(), cliente.getPassword())) {
            throw new SenhaIncorretaException("Senha incorreta.");
        }

        logger.info("Tentando loginAdmin para {} com roles: {}",
                cliente.getEmail(), cliente.getRoles());

        if (!cliente.getRoles().contains("ADMIN")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Acesso negado");
        }

        String token = jwtService.generateToken(cliente);

        return new LoginResponseDTO(cliente.getId(),
                cliente.getName(),
                cliente.getEmail(),
                token,
                cliente.getNumeroDocumento(),
                cliente.getTelefone(),
                cliente.getDatanascimento());
    }

    public ClientCreatedResponseDto cadastrarCliente(ClienteRequestDTO data){

        if (clienteRepository.findByEmail(data.email()).isPresent()) {
            throw new EmailCadastradoException("E-mail já cadastrado.");
        }

        Cliente cliente = mapper.toEntity(data);

        String senhaCriptografada = passwordEncoder.encode(cliente.getPassword());
        cliente.setPassword(senhaCriptografada);

        String token = jwtService.generateToken(cliente);

        return mapper.toClientCreatedResponse(cliente, token);
    }

    public ResponseEntity<?> buscarDadosUsuario(@RequestHeader("Authorization") String token) {
        try {
            // Removendo o "Bearer " do token
            String jwt = token.substring(7);

            // Extrair o email do token
            String email = jwtService.extractEmail(jwt);

            // Buscar o usuário no banco de dados
            Cliente cliente = clienteRepository.findByEmail(email)
                    .orElseThrow(() -> new UsuarioNaoEncontradoException("Usuário não encontrado"));

            // Retornar os dados do usuário
            return ResponseEntity.ok(cliente);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Token inválido ou expirado");
        }
    }

    public Cliente getAuthenticatedUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return clienteRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado"));
    }

    public boolean verifyPassword(String senhaAtual) {
        try {
            Cliente cliente = getAuthenticatedUser();
            return passwordEncoder.matches(senhaAtual, cliente.getPassword());
        } catch (Exception e) {
            throw e;
        }
    }

    public boolean changePassword(String senhaNova) {
        Cliente cliente = getAuthenticatedUser();
        cliente.setPassword(passwordEncoder.encode(senhaNova));
        clienteRepository.save(cliente);
        return true;
    }

    public void adicionarProdutoFavorito(String email, String produtoId) {
        Cliente cliente = clienteRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        cliente.adicionarFavorito(produtoId);
        clienteRepository.save(cliente);
    }

    public void removerProdutoFavorito(String email, String produtoId) {
        Cliente cliente = clienteRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        cliente.removerFavorito(produtoId);
        clienteRepository.save(cliente);
    }

    public List<ProdutoDTO> listarProdutosFavoritos(String email) {
        Cliente cliente = clienteRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        Set<String> favoritos = cliente.getFavoritos();

        return favoritos.stream()
                .map(produtoId -> restTemplate.getForObject(produtoServiceUrl + produtoId, ProdutoDTO.class))
                .collect(Collectors.toList());
    }

    public Cliente criarAdmin(AdminCreateDTO dto) throws Exception {
        if (clienteRepository.existsByEmail(dto.email())) {
            throw new Exception();
        }

        Cliente admin = new Cliente();
        admin.setEmail(dto.email());
        admin.setPassword(passwordEncoder.encode(dto.password()));
        admin.setRoles(List.of("ROLE_ADMIN", "ROLE_USER"));

        return clienteRepository.save(admin);
    }

    public void esqueceuSenha(EmailDTO email){
        try {
            if (!email.email().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
                throw new IllegalArgumentException("Email inválido");
            }
            String codigo = utilService.gerarCodigo();
            CodigoRecuperacao codigoRecuperacao = new CodigoRecuperacao(
                    email.email(),
                    LocalDateTime.now().plusMinutes(10),
                    codigo,
                    LocalDateTime.now(),
                    false);

            MimeMessage message = emailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom("derich.rosario22@gmail.com", "Você Perfumada");
            helper.setTo(email.email());
            helper.setSubject("Redefinir senha do usuário");



            // Corpo completo do e-mail
            String corpoEmail = String.format(
                    "<!DOCTYPE html>" +
                            "<html lang='pt-BR'>" +
                            "<head>" +
                            "  <meta charset='UTF-8'>" +
                            "  <meta name='viewport' content='width=device-width, initial-scale=1.0'>" +
                            "</head>" +
                            "<body style='font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;'>" +
                            "  <div style='max-width: 600px; margin: auto; background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);'>" +
                            "    <h2 style='color: #0066cc; text-align: center;'>Redefinição de Senha</h2>" +
                            "    <p style='font-size: 16px; color: #333;'>Você solicitou a redefinição da sua senha. Utilize o código abaixo para continuar com o processo:</p>" +
                            "    <div style='margin: 20px 0; text-align: center;'>" +
                            "      <span style='display: inline-block; background-color: #0066cc; color: #fff; font-size: 24px; padding: 12px 24px; border-radius: 8px; letter-spacing: 2px;'>%s</span>" +
                            "    </div>" +
                            "    <p style='font-size: 14px; color: #777;'>Se você não solicitou essa alteração, por favor ignore este e-mail.</p>" +
                            "    <p style='font-size: 14px; color: #777; text-align: center; margin-top: 30px;'>Você Perfumada</p>" +
                            "  </div>" +
                            "</body>" +
                            "</html>",
                    codigo
            );

            helper.setText(corpoEmail, true);
            emailSender.send(message);
            codigoRecuperacaoRepository.save(codigoRecuperacao);
        } catch (MessagingException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Erro ao enviar e-mail: " + e.getMessage());
        } catch (UnsupportedEncodingException e) {
            throw new RuntimeException(e);
        }
    }

    public void validarCodigoEsqueceuSenha(ValidarCodigoRequestDTO validarCodigoRequestDTO) {
        CodigoRecuperacao codigoRecuperacao = codigoRecuperacaoRepository.findByCodigo(validarCodigoRequestDTO.codigo())
                .orElseThrow(() -> new RuntimeException("Código não encontrado."));
        if (!validarCodigoRequestDTO.codigo().equals(codigoRecuperacao.getCodigo()) || !validarCodigoRequestDTO.email().equals(codigoRecuperacao.getEmail())){
            throw new RuntimeException("Código incorreto. " + validarCodigoRequestDTO.codigo() + " " + codigoRecuperacao.getCodigo() + " " + validarCodigoRequestDTO.email() + " " + codigoRecuperacao.getEmail());
        }
        if (codigoRecuperacao.getExpiracao().isBefore(LocalDateTime.now())){
            throw new RuntimeException("Código expirado.");
        }
        if (codigoRecuperacao.getUsado()){
            throw new RuntimeException("Você já utilizou este código");
        }
    }

    public void resetarSenha(ResetarSenhaRequestDTO request) {
        Cliente cliente = clienteRepository.findByEmail(request.email())
                .orElseThrow(() -> new RuntimeException("Não foi encontrado nenhum usuário com este email."));
        if (!request.novaSenha().equals(request.confirmarNovaSenha())){
            throw new IllegalArgumentException("As senhas não são idênticas");
        }
        cliente.setPassword(passwordEncoder.encode(request.novaSenha()));
        clienteRepository.save(cliente);
    }
}
