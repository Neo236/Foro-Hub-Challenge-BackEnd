package com.alura.foro.domain.usuario;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.security.core.userdetails.UserDetails;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    // Spring Data JPA arma la consulta SQL automáticamente basándose en el nombre del método
    UserDetails findByLogin(String login);
}