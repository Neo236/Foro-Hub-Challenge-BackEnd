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

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TopicoServiceTest {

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
    private Curso curso;

    @BeforeEach
    void setUp() {
        datosRegistro = new DatosRegistroTopico("Titulo", "Mensaje", 1L);
        autor = new Usuario(1L, "user", "pass", "ROLE_USER");
        curso = new Curso(1L, "Curso Java", "Programacion");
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
        when(topicoRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> topicoService.retornaDatosTopico(99L));
    }
}
