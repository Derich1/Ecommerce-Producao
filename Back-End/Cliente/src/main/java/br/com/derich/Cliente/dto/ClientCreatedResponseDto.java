package br.com.derich.Cliente.dto;

public record ClientCreatedResponseDto(
        Token token,
        String id,
        String name,
        String email,
        String numeroDocumento,
        String telefone,
        String datanascimento
) {

    public record Token(
            String token
    ){}
}
