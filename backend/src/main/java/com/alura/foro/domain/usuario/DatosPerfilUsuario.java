package com.alura.foro.domain.usuario;

public record DatosPerfilUsuario(
        Long id,
        String login,
        String rol,
        long topicosCreados,
        long respuestasEscritas,
        long solucionesAceptadas
) {
}
