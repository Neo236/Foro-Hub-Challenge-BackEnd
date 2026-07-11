package com.alura.foro.domain.topico;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TopicoRepository extends JpaRepository<Topico, Long> {

    boolean existsByTituloAndMensajeAndActivoTrue(String titulo, String mensaje);
    Page<Topico> findAllByActivoTrue(Pageable paginacion);
    long countByAutorIdAndActivoTrue(Long autorId);
}