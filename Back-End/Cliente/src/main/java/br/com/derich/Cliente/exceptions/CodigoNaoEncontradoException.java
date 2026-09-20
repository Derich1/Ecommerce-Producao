package br.com.derich.Cliente.exceptions;

public class CodigoNaoEncontradoException extends RuntimeException {
    public CodigoNaoEncontradoException(String message) {
        super(message);
    }
}
