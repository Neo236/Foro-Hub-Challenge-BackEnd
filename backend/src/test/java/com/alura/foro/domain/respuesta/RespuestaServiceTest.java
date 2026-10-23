package com.alura.foro.domain.respuesta;

import com.alura.foro.domain.curso.Curso;
import com.alura.foro.domain.topico.DatosRegistroTopico;
import com.alura.foro.domain.topico.EstadoTopico;
import com.alura.foro.domain.topico.Topico;
import com.alura.foro.domain.topico.TopicoRepository;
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
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RespuestaServiceTest {

    @Mock
    private RespuestaRepository respuestaRepository;

    @Mock
    private TopicoRepository topicoRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @InjectMocks
    private RespuestaService respuestaService;

    private Usuario autorDelTopico;
    private Usuario otroUsuario;
    private Usuario admin;
    private Topico topico;

    @BeforeEach
    void setUp() {
        autorDelTopico = new Usuario(1L, "autor", "pass", "ROLE_USER");
        otroUsuario = new Usuario(2L, "otro", "pass", "ROLE_USER");
        admin = new Usuario(3L, "admin", "pass", "ROLE_ADMIN");
        topico = new Topico(new DatosRegistroTopico("Titulo", "Mensaje", 1L),
                autorDelTopico, new Curso(1L, "Curso Java", "Programacion"));
    }

    @Test
    void noExponeLasRespuestasDeUnTopicoBorrado() {
        // Regresión: el endpoint es público, y con existsById a secas las respuestas de
        // un tópico dado de baja seguían siendo legibles para cualquiera con el id.
        when(topicoRepository.existsByIdAndActivoTrue(1L)).thenReturn(false);

        assertThrows(EntityNotFoundException.class, () -> respuestaService.listarPorTopico(1L));
        verify(respuestaRepository, never()).findByTopicoIdOrderByFechaCreacionAsc(any());
    }

    @Test
    void listaLasRespuestasDeUnTopicoActivo() {
        when(topicoRepository.existsByIdAndActivoTrue(1L)).thenReturn(true);
        when(respuestaRepository.findByTopicoIdOrderByFechaCreacionAsc(1L))
                .thenReturn(java.util.List.of(new Respuesta("Una respuesta", topico, otroUsuario)));

        var respuestas = respuestaService.listarPorTopico(1L);

        assertEquals(1, respuestas.size());
        assertEquals("Una respuesta", respuestas.getFirst().mensaje());
    }

    @Test
    void noSePuedeResponderUnTopicoBorrado() {
        when(topicoRepository.findByIdAndActivoTrue(1L)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class,
                () -> respuestaService.agregarRespuesta(1L, new DatosRegistroRespuesta("Hola"), 2L));
        verify(respuestaRepository, never()).save(any());
    }

    @Test
    void responderDejaElTopicoComoNoSolucionado() {
        when(topicoRepository.findByIdAndActivoTrue(1L)).thenReturn(Optional.of(topico));
        when(usuarioRepository.findById(2L)).thenReturn(Optional.of(otroUsuario));
        when(respuestaRepository.save(any(Respuesta.class))).thenAnswer(i -> i.getArgument(0));

        respuestaService.agregarRespuesta(1L, new DatosRegistroRespuesta("Probá con esto"), 2L);

        assertEquals(EstadoTopico.NO_SOLUCIONADO, topico.getStatus());
    }

    @Test
    void soloElAutorDelTopicoPuedeMarcarLaSolucion() {
        var respuesta = new Respuesta("Una respuesta", topico, otroUsuario);
        when(respuestaRepository.findWithTopicoById(1L)).thenReturn(Optional.of(respuesta));

        assertThrows(AccessDeniedException.class, () -> respuestaService.marcarComoSolucion(1L, otroUsuario));
        assertEquals(Boolean.FALSE, respuesta.getSolucion());
    }

    @Test
    void elAutorDelTopicoMarcaLaSolucionYElTopicoQuedaSolucionado() {
        var respuesta = new Respuesta("Una respuesta", topico, otroUsuario);
        when(respuestaRepository.findWithTopicoById(1L)).thenReturn(Optional.of(respuesta));

        respuestaService.marcarComoSolucion(1L, autorDelTopico);

        assertTrue(respuesta.getSolucion());
        assertEquals(EstadoTopico.SOLUCIONADO, topico.getStatus());
    }

    @Test
    void unAdministradorTambienPuedeMarcarLaSolucion() {
        var respuesta = new Respuesta("Una respuesta", topico, otroUsuario);
        when(respuestaRepository.findWithTopicoById(1L)).thenReturn(Optional.of(respuesta));

        respuestaService.marcarComoSolucion(1L, admin);

        assertTrue(respuesta.getSolucion());
    }

    @Test
    void noSePuedeMarcarLaSolucionDeUnTopicoBorrado() {
        topico.desactivarTopico();
        var respuesta = new Respuesta("Una respuesta", topico, otroUsuario);
        when(respuestaRepository.findWithTopicoById(1L)).thenReturn(Optional.of(respuesta));

        assertThrows(EntityNotFoundException.class,
                () -> respuestaService.marcarComoSolucion(1L, autorDelTopico));
    }
}
