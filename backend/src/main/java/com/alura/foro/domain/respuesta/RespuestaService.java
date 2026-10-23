package com.alura.foro.domain.respuesta;

import com.alura.foro.domain.ValidacionException;
import com.alura.foro.domain.topico.TopicoRepository;
import com.alura.foro.domain.usuario.Usuario;
import com.alura.foro.domain.usuario.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RespuestaService {

    private static final String ROL_ADMIN = "ROLE_ADMIN";

    private final RespuestaRepository respuestaRepository;
    private final TopicoRepository topicoRepository;
    private final UsuarioRepository usuarioRepository;

    public RespuestaService(RespuestaRepository respuestaRepository, TopicoRepository topicoRepository,
                            UsuarioRepository usuarioRepository) {
        this.respuestaRepository = respuestaRepository;
        this.topicoRepository = topicoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    /**
     * Este endpoint es público, así que filtrar por `activo` importa: con un
     * {@code existsById} a secas, las respuestas de un tópico borrado seguían siendo
     * legibles por cualquiera que conociera el id.
     */
    @Transactional(readOnly = true)
    public List<DatosRespuesta> listarPorTopico(Long topicoId) {
        if (!topicoRepository.existsByIdAndActivoTrue(topicoId)) {
            throw new EntityNotFoundException("Tópico no encontrado");
        }
        return respuestaRepository.findByTopicoIdOrderByFechaCreacionAsc(topicoId)
                .stream().map(DatosRespuesta::new).toList();
    }

    @Transactional
    public DatosRespuesta agregarRespuesta(Long topicoId, DatosRegistroRespuesta datos, Long autorId) {
        var topico = topicoRepository.findByIdAndActivoTrue(topicoId)
                .orElseThrow(() -> new EntityNotFoundException("Tópico no encontrado"));
        var autor = usuarioRepository.findById(autorId)
                .orElseThrow(() -> new ValidacionException("Autor no encontrado"));

        var respuesta = respuestaRepository.save(new Respuesta(datos.mensaje(), topico, autor));
        topico.marcarRespondido();

        return new DatosRespuesta(respuesta);
    }

    @Transactional
    public DatosRespuesta marcarComoSolucion(Long respuestaId, Usuario usuarioAutenticado) {
        var respuesta = respuestaRepository.findWithTopicoById(respuestaId)
                .orElseThrow(() -> new EntityNotFoundException("Respuesta no encontrada"));

        var topico = respuesta.getTopico();
        if (Boolean.FALSE.equals(topico.getActivo())) {
            throw new EntityNotFoundException("Respuesta no encontrada");
        }

        boolean esAutorDelTopico = topico.getAutor().getId().equals(usuarioAutenticado.getId());
        boolean esAdmin = usuarioAutenticado.getAuthorities()
                .contains(new SimpleGrantedAuthority(ROL_ADMIN));

        if (!esAutorDelTopico && !esAdmin) {
            throw new AccessDeniedException("Solo el autor del tópico puede marcar la solución");
        }

        respuesta.marcarComoSolucion();
        topico.marcarSolucionado();

        return new DatosRespuesta(respuesta);
    }
}
