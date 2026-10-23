package com.alura.foro.domain.respuesta;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RespuestaRepository extends JpaRepository<Respuesta, Long> {

    /** Con el autor incluido: DatosRespuesta lo necesita y si no genera un N+1. */
    @EntityGraph(attributePaths = "autor")
    List<Respuesta> findByTopicoIdOrderByFechaCreacionAsc(Long topicoId);

    @EntityGraph(attributePaths = {"autor", "topico", "topico.autor"})
    Optional<Respuesta> findWithTopicoById(Long id);

    long countByAutorId(Long autorId);

    long countByAutorIdAndSolucionTrue(Long autorId);
}
