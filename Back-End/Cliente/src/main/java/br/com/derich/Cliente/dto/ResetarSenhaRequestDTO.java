package br.com.derich.Cliente.dto;

import jakarta.validation.constraints.NotBlank;

public record ResetarSenhaRequestDTO(
        @NotBlank
        String email,

        @NotBlank
        String novaSenha,

        @NotBlank
        String confirmarNovaSenha
) {}
