package br.com.derich.Cliente.util;

import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
public class UtilService {

    public String gerarCodigo() {
        SecureRandom random = new SecureRandom();
        int codigo = 10000000 + random.nextInt(90000000);// Gera número entre 100000-999999
        return String.valueOf(codigo);
    }
}
