package com.alura.foro.domain.usuario;

import com.alura.foro.domain.RecursoDuplicadoException;
import com.alura.foro.domain.respuesta.RespuestaRepository;
import com.alura.foro.domain.topico.TopicoRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final TopicoRepository topicoRepository;
    private final RespuestaRepository respuestaRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, TopicoRepository topicoRepository,
                          RespuestaRepository respuestaRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.topicoRepository = topicoRepository;
        this.respuestaRepository = respuestaRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * El rol nunca sale de los datos de registro: todos entran como ROLE_USER y los
     * administradores se promueven a mano en la base. Si el rol viniera en el cuerpo,
     * cualquiera podría registrarse como administrador.
     */
    @Transactional
    public void registrar(DatosRegistroUsuario datos) {
        if (usuarioRepository.findByLogin(datos.login()).isPresent()) {
            throw new RecursoDuplicadoException("El login ya está en uso");
        }

        var usuario = new Usuario(datos.login(), passwordEncoder.encode(datos.clave()));
        usuarioRepository.save(usuario);
    }

    @Transactional(readOnly = true)
    public DatosPerfilUsuario perfilDe(Usuario usuario) {
        return new DatosPerfilUsuario(
                usuario.getId(),
                usuario.getLogin(),
                usuario.getRol(),
                topicoRepository.countByAutorIdAndActivoTrue(usuario.getId()),
                respuestaRepository.countByAutorId(usuario.getId()),
                respuestaRepository.countByAutorIdAndSolucionTrue(usuario.getId())
        );
    }
}
