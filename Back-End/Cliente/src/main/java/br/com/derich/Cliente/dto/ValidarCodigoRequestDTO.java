package br.com.derich.Cliente.dto;

public record ValidarCodigoRequestDTO(
        String email,
        String codigo
) {
}
