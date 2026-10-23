package com.alura.foro.infra.security;

import com.alura.foro.domain.RecursoDuplicadoException;
import com.alura.foro.domain.ValidacionException;
import jakarta.persistence.EntityNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;

@RestControllerAdvice
public class TratadorDeErrores {

    private static final Logger log = LoggerFactory.getLogger(TratadorDeErrores.class);

    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<Void> tratarError404() {
        return ResponseEntity.notFound().build();
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<List<DatosErrorValidacion>> tratarError400(MethodArgumentNotValidException e) {
        var errores = e.getFieldErrors().stream()
                .map(DatosErrorValidacion::new)
                .toList();

        return ResponseEntity.badRequest().body(errores);
    }

    public record DatosErrorValidacion(String campo, String error) {
        public DatosErrorValidacion(FieldError error) {
            this(error.getField(), error.getDefaultMessage());
        }
    }

    /**
     * Hibernate envuelve los errores del driver, así que el handler de
     * {@code SQLIntegrityConstraintViolationException} que había antes no llegaba a
     * dispararse nunca: lo que sale del repositorio es siempre esta excepción de Spring.
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<String> tratarErrorDeIntegridad(DataIntegrityViolationException e) {
        log.warn("Violación de integridad en la base", e);
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body("Error: la operación choca con un registro existente.");
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<String> tratarError400(HttpMessageNotReadableException e) {
        return ResponseEntity.badRequest().body("Error: El formato del JSON enviado es inválido.");
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<String> tratarErrorCredencialesInvalidas() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Error: Credenciales incorrectas.");
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<String> tratarErrorAutenticacion() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Error: Fallo en la autenticación.");
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<String> tratarErrorAccesoDenegado() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Error: Acceso denegado.");
    }

    @ExceptionHandler(ValidacionException.class)
    public ResponseEntity<String> tratarErrorDeValidacion(ValidacionException e) {
        return ResponseEntity.badRequest().body(e.getMessage());
    }

    @ExceptionHandler(RecursoDuplicadoException.class)
    public ResponseEntity<String> tratarErrorRecursoDuplicado(RecursoDuplicadoException e) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
    }

    /**
     * Red de contención: cualquier excepción no prevista sale como 500 con un cuerpo
     * genérico. El detalle va al log y no a la respuesta, para no publicarle el stack
     * trace ni la estructura interna a quien hizo la petición.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<String> tratarErrorInesperado(Exception e) {
        log.error("Error no contemplado", e);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error interno del servidor.");
    }
}
