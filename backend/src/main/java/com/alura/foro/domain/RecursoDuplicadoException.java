package com.alura.foro.domain;

/**
 * Intento de crear un recurso que ya existe. Se traduce a HTTP 409.
 */
public class RecursoDuplicadoException extends RuntimeException {
    public RecursoDuplicadoException(String mensaje) {
        super(mensaje);
    }
}
