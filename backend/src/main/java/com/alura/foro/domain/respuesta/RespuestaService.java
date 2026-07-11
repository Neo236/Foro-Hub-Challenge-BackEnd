package com.alura.foro.domain.respuesta;

import com.alura.foro.domain.topico.TopicoRepository;
import com.alura.foro.domain.usuario.Usuario;
import com.alura.foro.domain.usuario.UsuarioRepository;
import com.alura.foro.domain.ValidacionException;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RespuestaService {

    @Autowired
    private RespuestaRepository respuestaRepository;

    @Autowired
    private TopicoRepository topicoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    public List<DatosRespuesta> listarPorTopico(Long topicoId) {
        if (!topicoRepository.existsById(topicoId)) {
            throw new EntityNotFoundException("Tópico no encontrado");
        }
        return respuestaRepository.findByTopicoIdOrderByFechaCreacionAsc(topicoId)
                .stream().map(DatosRespuesta::new).toList();
    }

    public DatosRespuesta agregarRespuesta(Long topicoId, DatosRegistroRespuesta datos, Long autorId) {
        var topico = topicoRepository.findById(topicoId)
                .orElseThrow(() -> new EntityNotFoundException("Tópico no encontrado"));
        if (Boolean.FALSE.equals(topico.getActivo())) {
            throw new EntityNotFoundException("Tópico no encontrado");
        }
        var autor = usuarioRepository.findById(autorId)
                .orElseThrow(() -> new ValidacionException("Autor no encontrado"));

        var respuesta = respuestaRepository.save(new Respuesta(datos.mensaje(), topico, autor));
        topico.marcarRespondido();

        return new DatosRespuesta(respuesta);
    }

    public DatosRespuesta marcarComoSolucion(Long respuestaId, Usuario usuarioAutenticado) {
        var respuesta = respuestaRepository.findById(respuestaId)
                .orElseThrow(() -> new EntityNotFoundException("Respuesta no encontrada"));

        var topico = respuesta.getTopico();
        boolean esAutorDelTopico = topico.getAutor().getId().equals(usuarioAutenticado.getId());
        boolean esAdmin = usuarioAutenticado.getAuthorities()
                .contains(new SimpleGrantedAuthority("ROLE_ADMIN"));

        if (!esAutorDelTopico && !esAdmin) {
            throw new AccessDeniedException("Solo el autor del tópico puede marcar la solución");
        }

        respuesta.marcarComoSolucion();
        topico.marcarSolucionado();

        return new DatosRespuesta(respuesta);
    }
}
