package com.alura.foro.domain.respuesta;

import java.time.LocalDateTime;

public record DatosRespuesta(
        Long id,
        String mensaje,
        String autor,
        LocalDateTime fechaCreacion,
        Boolean solucion
) {
    public DatosRespuesta(Respuesta respuesta) {
        this(respuesta.getId(), respuesta.getMensaje(),
                respuesta.getAutor() != null ? respuesta.getAutor().getLogin() : null,
                respuesta.getFechaCreacion(), respuesta.getSolucion());
    }
}
