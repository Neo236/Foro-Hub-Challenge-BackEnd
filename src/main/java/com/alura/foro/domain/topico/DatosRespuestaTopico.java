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
        this(topico.getId(), topico.getTitulo(), topico.getMensaje(), topico.getAutor(),
                topico.getCurso(), topico.getFechaCreacion(), topico.getStatus().toString());
    }
}