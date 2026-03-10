package com.alura.foro.domain.topico;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TopicoRepository extends JpaRepository<Topico, Long> {

    // Aquí luego agregaremos métodos para buscar duplicados
    boolean existsByTituloAndMensaje(String titulo, String mensaje);
}