package com.alura.foro.domain.usuario;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    /**
     * Devuelve {@link Usuario} y no {@code UserDetails}: esa interfaz no expone el id ni
     * el rol, así que cada llamador terminaba casteando el resultado.
     */
    Optional<Usuario> findByLogin(String login);
}
