package com.alura.foro.controller;

import com.alura.foro.domain.RecursoDuplicadoException;
import com.alura.foro.domain.respuesta.RespuestaRepository;
import com.alura.foro.domain.topico.TopicoRepository;
import com.alura.foro.domain.usuario.DatosPerfilUsuario;
import com.alura.foro.domain.usuario.DatosRegistroUsuario;
import com.alura.foro.domain.usuario.Usuario;
import com.alura.foro.domain.usuario.UsuarioRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private TopicoRepository topicoRepository;

    @Autowired
    private RespuestaRepository respuestaRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/registro")
    @Transactional
    public ResponseEntity<String> registrarUsuario(@RequestBody @Valid DatosRegistroUsuario datos) {
        if (usuarioRepository.findByLogin(datos.login()) != null) {
            throw new RecursoDuplicadoException("El login ya está en uso");
        }

        String claveEncriptada = passwordEncoder.encode(datos.clave());
        Usuario usuario = new Usuario(datos.login(), claveEncriptada);
        usuarioRepository.save(usuario);

        return ResponseEntity.status(HttpStatus.CREATED).body("Usuario registrado exitosamente");
    }

    @GetMapping("/me")
    public ResponseEntity<DatosPerfilUsuario> perfilActual(Authentication authentication) {
        Usuario usuario = (Usuario) authentication.getPrincipal();
        var perfil = new DatosPerfilUsuario(
                usuario.getId(),
                usuario.getLogin(),
                usuario.getRol(),
                topicoRepository.countByAutorIdAndActivoTrue(usuario.getId()),
                respuestaRepository.countByAutorId(usuario.getId()),
                respuestaRepository.countByAutorIdAndSolucionTrue(usuario.getId())
        );
        return ResponseEntity.ok(perfil);
    }
}
