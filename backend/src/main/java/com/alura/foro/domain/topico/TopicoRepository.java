package com.alura.foro.domain.topico;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TopicoRepository extends JpaRepository<Topico, Long> {

    boolean existsByTituloAndMensajeAndActivoTrue(String titulo, String mensaje);

    boolean existsByIdAndActivoTrue(Long id);

    /**
     * El grafo trae autor y curso en el mismo select. Sin él, DatosRespuestaTopico
     * los toca al construirse y una página de 10 tópicos dispara 21 consultas.
     */
    @EntityGraph(attributePaths = {"autor", "curso"})
    Page<Topico> findAllByActivoTrue(Pageable paginacion);

    @EntityGraph(attributePaths = {"autor", "curso"})
    Optional<Topico> findByIdAndActivoTrue(Long id);

    long countByAutorIdAndActivoTrue(Long autorId);
}
