package com.alura.foro.domain.topico;

import com.alura.foro.domain.RecursoDuplicadoException;
import com.alura.foro.domain.ValidacionException;
import com.alura.foro.domain.curso.Curso;
import com.alura.foro.domain.curso.CursoRepository;
import com.alura.foro.domain.usuario.Usuario;
import com.alura.foro.domain.usuario.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TopicoServiceTest {

    @Mock
    private TopicoRepository topicoRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private CursoRepository cursoRepository;

    @InjectMocks
    private TopicoService topicoService;

    private DatosRegistroTopico datosRegistro;
    private Usuario autor;
    private Usuario intruso;
    private Usuario admin;
    private Curso curso;

    @BeforeEach
    void setUp() {
        datosRegistro = new DatosRegistroTopico("Titulo", "Mensaje", 1L);
        autor = new Usuario(1L, "user", "pass", "ROLE_USER");
        intruso = new Usuario(2L, "otro", "pass", "ROLE_USER");
        admin = new Usuario(3L, "admin", "pass", "ROLE_ADMIN");
        curso = new Curso(1L, "Curso Java", "Programacion");
    }

    private Topico topicoDe(Usuario propietario) {
        return new Topico(datosRegistro, propietario, curso);
    }

    @Test
    void deberiaRegistrarTopicoExitosamente() {
        when(topicoRepository.existsByTituloAndMensajeAndActivoTrue(datosRegistro.titulo(), datosRegistro.mensaje()))
                .thenReturn(false);
        when(usuarioRepository.findById(1L)).thenReturn(Optional.of(autor));
        when(cursoRepository.findById(1L)).thenReturn(Optional.of(curso));
        when(topicoRepository.save(any(Topico.class))).thenAnswer(i -> i.getArguments()[0]);

        DatosRespuestaTopico respuesta = topicoService.registrarTopico(datosRegistro, autor.getId());

        assertNotNull(respuesta);
        assertEquals("Titulo", respuesta.titulo());
        verify(topicoRepository, times(1)).save(any(Topico.class));
    }

    @Test
    void deberiaLanzarExcepcionAlRegistrarTopicoDuplicado() {
        when(topicoRepository.existsByTituloAndMensajeAndActivoTrue(datosRegistro.titulo(), datosRegistro.mensaje()))
                .thenReturn(true);

        assertThrows(RecursoDuplicadoException.class,
                () -> topicoService.registrarTopico(datosRegistro, autor.getId()));
        verify(topicoRepository, never()).save(any(Topico.class));
    }

    @Test
    void deberiaLanzarExcepcionSiElCursoNoExiste() {
        when(topicoRepository.existsByTituloAndMensajeAndActivoTrue(any(), any())).thenReturn(false);
        when(usuarioRepository.findById(1L)).thenReturn(Optional.of(autor));
        when(cursoRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(ValidacionException.class,
                () -> topicoService.registrarTopico(datosRegistro, autor.getId()));
    }

    @Test
    void deberiaLanzarNotFoundAlBuscarTopicoInexistente() {
        when(topicoRepository.findByIdAndActivoTrue(99L)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> topicoService.retornaDatosTopico(99L));
    }

    @Test
    void unTopicoBorradoSeComportaComoInexistente() {
        // findByIdAndActivoTrue filtra en la consulta: un tópico dado de baja no vuelve.
        when(topicoRepository.findByIdAndActivoTrue(1L)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> topicoService.retornaDatosTopico(1L));
    }

    @Test
    void elAutorPuedeEditarSuTopico() {
        var topico = topicoDe(autor);
        when(topicoRepository.findByIdAndActivoTrue(1L)).thenReturn(Optional.of(topico));

        var datos = new DatosActualizarTopico(1L, "Titulo nuevo", null, null);
        var respuesta = topicoService.actualizarTopico(1L, datos, autor);

        assertEquals("Titulo nuevo", respuesta.titulo());
    }

    @Test
    void unUsuarioAjenoNoPuedeEditarElTopicoDeOtro() {
        var topico = topicoDe(autor);
        when(topicoRepository.findByIdAndActivoTrue(1L)).thenReturn(Optional.of(topico));

        var datos = new DatosActualizarTopico(1L, "Titulo secuestrado", null, null);

        assertThrows(AccessDeniedException.class, () -> topicoService.actualizarTopico(1L, datos, intruso));
        assertEquals("Titulo", topico.getTitulo(), "el tópico no debe quedar modificado");
    }

    @Test
    void unAdministradorPuedeEditarElTopicoDeCualquiera() {
        var topico = topicoDe(autor);
        when(topicoRepository.findByIdAndActivoTrue(1L)).thenReturn(Optional.of(topico));

        var datos = new DatosActualizarTopico(1L, "Editado por moderacion", null, null);
        var respuesta = topicoService.actualizarTopico(1L, datos, admin);

        assertEquals("Editado por moderacion", respuesta.titulo());
    }

    @Test
    void elAutorPuedeBorrarSuTopico() {
        var topico = topicoDe(autor);
        when(topicoRepository.findByIdAndActivoTrue(1L)).thenReturn(Optional.of(topico));

        topicoService.eliminarTopico(1L, autor);

        assertEquals(Boolean.FALSE, topico.getActivo());
    }

    @Test
    void unUsuarioAjenoNoPuedeBorrarElTopicoDeOtro() {
        var topico = topicoDe(autor);
        when(topicoRepository.findByIdAndActivoTrue(1L)).thenReturn(Optional.of(topico));

        assertThrows(AccessDeniedException.class, () -> topicoService.eliminarTopico(1L, intruso));
        assertTrue(topico.getActivo(), "el tópico debe seguir activo");
    }

    @Test
    void unAdministradorPuedeBorrarElTopicoDeCualquiera() {
        var topico = topicoDe(autor);
        when(topicoRepository.findByIdAndActivoTrue(1L)).thenReturn(Optional.of(topico));

        topicoService.eliminarTopico(1L, admin);

        assertEquals(Boolean.FALSE, topico.getActivo());
    }
}
