package com.alura.foro.domain.topico;

import com.alura.foro.domain.RecursoDuplicadoException;
import com.alura.foro.domain.ValidacionException;
import com.alura.foro.domain.curso.CursoRepository;
import com.alura.foro.domain.usuario.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class TopicoService {

    @Autowired
    private TopicoRepository topicoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private CursoRepository cursoRepository;

    public DatosRespuestaTopico registrarTopico(DatosRegistroTopico datos, Long autorId) {
        if (topicoRepository.existsByTituloAndMensajeAndActivoTrue(datos.titulo(), datos.mensaje())) {
            throw new RecursoDuplicadoException("Ya existe un tópico con el mismo título y mensaje");
        }

        var autor = usuarioRepository.findById(autorId)
                .orElseThrow(() -> new ValidacionException("Autor no encontrado"));
        var curso = cursoRepository.findById(datos.cursoId())
                .orElseThrow(() -> new ValidacionException("Curso no encontrado"));

        Topico topico = new Topico(datos, autor, curso);
        topicoRepository.save(topico);

        return new DatosRespuestaTopico(topico);
    }

    public Page<DatosRespuestaTopico> listadoTopicos(Pageable paginacion) {
        return topicoRepository.findAllByActivoTrue(paginacion).map(DatosRespuestaTopico::new);
    }

    public DatosRespuestaTopico retornaDatosTopico(Long id) {
        return new DatosRespuestaTopico(buscarTopicoActivo(id));
    }

    public DatosRespuestaTopico actualizarTopico(Long id, DatosActualizarTopico datos) {
        Topico topico = buscarTopicoActivo(id);
        topico.actualizarDatos(datos);
        return new DatosRespuestaTopico(topico);
    }

    public void eliminarTopico(Long id) {
        buscarTopicoActivo(id).desactivarTopico();
    }

    public Topico buscarTopicoActivo(Long id) {
        Topico topico = topicoRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Tópico no encontrado"));
        if (Boolean.FALSE.equals(topico.getActivo())) {
            throw new EntityNotFoundException("Tópico no encontrado");
        }
        return topico;
    }
}
