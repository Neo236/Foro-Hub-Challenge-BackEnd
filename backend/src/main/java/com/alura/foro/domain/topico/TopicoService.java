package com.alura.foro.domain.topico;

import com.alura.foro.domain.RecursoDuplicadoException;
import com.alura.foro.domain.ValidacionException;
import com.alura.foro.domain.curso.CursoRepository;
import com.alura.foro.domain.usuario.Usuario;
import com.alura.foro.domain.usuario.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Reglas de negocio de los tópicos, incluida la de quién puede tocar cada uno.
 *
 * <p>Las transacciones se abren acá y no en el controlador: el límite transaccional es
 * una decisión del dominio. Además permite que el permiso y la modificación ocurran en
 * la misma transacción, y que la regla se pueda testear sin levantar el contexto web.
 */
@Service
public class TopicoService {

    private static final String ROL_ADMIN = "ROLE_ADMIN";

    private final TopicoRepository topicoRepository;
    private final UsuarioRepository usuarioRepository;
    private final CursoRepository cursoRepository;

    public TopicoService(TopicoRepository topicoRepository, UsuarioRepository usuarioRepository,
                         CursoRepository cursoRepository) {
        this.topicoRepository = topicoRepository;
        this.usuarioRepository = usuarioRepository;
        this.cursoRepository = cursoRepository;
    }

    @Transactional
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

    @Transactional(readOnly = true)
    public Page<DatosRespuestaTopico> listadoTopicos(Pageable paginacion) {
        return topicoRepository.findAllByActivoTrue(paginacion).map(DatosRespuestaTopico::new);
    }

    @Transactional(readOnly = true)
    public DatosRespuestaTopico retornaDatosTopico(Long id) {
        return new DatosRespuestaTopico(buscarTopicoActivo(id));
    }

    @Transactional
    public DatosRespuestaTopico actualizarTopico(Long id, DatosActualizarTopico datos, Usuario solicitante) {
        Topico topico = buscarTopicoActivo(id);
        verificarPermisos(topico, solicitante);
        topico.actualizarDatos(datos);
        return new DatosRespuestaTopico(topico);
    }

    @Transactional
    public void eliminarTopico(Long id, Usuario solicitante) {
        Topico topico = buscarTopicoActivo(id);
        verificarPermisos(topico, solicitante);
        topico.desactivarTopico();
    }

    /** Un tópico borrado es, para todos los efectos, un tópico que no existe. */
    @Transactional(readOnly = true)
    public Topico buscarTopicoActivo(Long id) {
        return topicoRepository.findByIdAndActivoTrue(id)
                .orElseThrow(() -> new EntityNotFoundException("Tópico no encontrado"));
    }

    /** Solo el autor del tópico o un administrador pueden modificarlo o borrarlo. */
    private void verificarPermisos(Topico topico, Usuario solicitante) {
        boolean esAutor = topico.getAutor().getId().equals(solicitante.getId());
        boolean esAdmin = solicitante.getAuthorities().contains(new SimpleGrantedAuthority(ROL_ADMIN));

        if (!esAutor && !esAdmin) {
            throw new AccessDeniedException("No tienes permisos para realizar esta acción");
        }
    }
}
