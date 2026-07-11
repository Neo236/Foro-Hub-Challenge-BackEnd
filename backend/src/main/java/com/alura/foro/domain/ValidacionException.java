package com.alura.foro.domain;

/**
 * Error de validación de reglas de negocio. Se traduce a HTTP 400.
 */
public class ValidacionException extends RuntimeException {
    public ValidacionException(String mensaje) {
        super(mensaje);
    }
}
