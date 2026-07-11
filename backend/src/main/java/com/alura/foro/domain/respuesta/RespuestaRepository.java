package com.alura.foro.domain.respuesta;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RespuestaRepository extends JpaRepository<Respuesta, Long> {

    List<Respuesta> findByTopicoIdOrderByFechaCreacionAsc(Long topicoId);

    long countByAutorId(Long autorId);

    long countByAutorIdAndSolucionTrue(Long autorId);
}
