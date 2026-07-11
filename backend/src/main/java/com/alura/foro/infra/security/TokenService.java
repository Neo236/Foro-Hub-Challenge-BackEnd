package com.alura.foro.infra.security;

import com.alura.foro.domain.usuario.Usuario;
import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTCreationException;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class TokenService {

    private static final String ISSUER = "foro hub";
    private static final long HORAS_EXPIRACION = 2;

    @Value("${api.security.token.secret}")
    private String apiSecret;

    public String generarToken(Usuario usuario) {
        try {
            Algorithm algorithm = Algorithm.HMAC256(apiSecret);
            return JWT.create()
                    .withIssuer(ISSUER)
                    .withSubject(usuario.getLogin())
                    .withClaim("id", usuario.getId())
                    .withExpiresAt(generarFechaExpiracion())
                    .sign(algorithm);
        } catch (JWTCreationException exception) {
            throw new IllegalStateException("Error al generar el token JWT", exception);
        }
    }

    /**
     * Valida el token y devuelve su subject (login del usuario).
     *
     * @throws JWTVerificationException si el token es nulo, inválido o expiró.
     */
    public String getSubject(String token) {
        if (token == null || token.isBlank()) {
            throw new JWTVerificationException("Token ausente");
        }

        Algorithm algorithm = Algorithm.HMAC256(apiSecret);
        DecodedJWT decodedJWT = JWT.require(algorithm)
                .withIssuer(ISSUER)
                .build()
                .verify(token);

        String subject = decodedJWT.getSubject();
        if (subject == null || subject.isBlank()) {
            throw new JWTVerificationException("El token no contiene subject");
        }
        return subject;
    }

    private Instant generarFechaExpiracion() {
        return Instant.now().plus(HORAS_EXPIRACION, ChronoUnit.HOURS);
    }
}
