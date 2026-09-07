package br.com.derich.Cliente.dto;

public record ClienteResponseDTO(
        String id,
        String name,
        String numeroDocumento,
        String datanascimento,
        String telefone,
        String email,
        String password
) {}
