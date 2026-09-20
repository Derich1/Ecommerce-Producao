package br.com.derich.Cliente.exceptions;

public class CodigoExpiradoException extends RuntimeException {
    public CodigoExpiradoException(String message) {
        super(message);
    }
}
