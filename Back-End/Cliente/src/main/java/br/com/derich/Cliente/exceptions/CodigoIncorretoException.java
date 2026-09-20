package br.com.derich.Cliente.exceptions;

public class CodigoIncorretoException extends RuntimeException {
    public CodigoIncorretoException(String message) {
        super(message);
    }
}
