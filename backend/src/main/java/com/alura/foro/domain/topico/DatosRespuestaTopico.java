package com.alura.foro.domain.topico;

import java.time.LocalDateTime;

public record DatosRespuestaTopico(
        Long id,
        String titulo,
        String mensaje,
        String autor,
        String curso,
        LocalDateTime fechaCreacion,
        String status
) {
    // Constructor para mapear fácilmente desde la entidad al DTO
    public DatosRespuestaTopico(Topico topico) {
        this(topico.getId(), topico.getTitulo(), topico.getMensaje(),
                topico.getAutor() != null ? topico.getAutor().getLogin() : null,
                topico.getCurso() != null ? topico.getCurso().getNombre() : null,
                topico.getFechaCreacion(), topico.getStatus().toString());
    }
}