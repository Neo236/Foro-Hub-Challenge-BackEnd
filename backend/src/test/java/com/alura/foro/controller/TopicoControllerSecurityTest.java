package com.alura.foro.controller;

import com.alura.foro.domain.topico.DatosRespuestaTopico;
import com.alura.foro.domain.topico.TopicoService;
import com.alura.foro.domain.usuario.Usuario;
import com.alura.foro.domain.usuario.UsuarioRepository;
import com.alura.foro.infra.security.SecurityConfigurations;
import com.alura.foro.infra.security.SecurityFilter;
import com.alura.foro.infra.security.TokenService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Verifica el contrato de seguridad de la API tal como lo ve un cliente HTTP: qué se
 * puede leer sin cuenta y qué exige token. La lógica de permisos por dueño se prueba
 * en {@code TopicoServiceTest}; acá sólo importa el filtro y la cadena de seguridad.
 */
@WebMvcTest(TopicoController.class)
@Import({SecurityConfigurations.class, SecurityFilter.class})
@TestPropertySource(properties = {
        "cors.allowed-origins=http://localhost:5173",
        "api.security.token.secret=secreto-solo-para-tests"
})
class TopicoControllerSecurityTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private TopicoService topicoService;

    @MockitoBean
    private TokenService tokenService;

    @MockitoBean
    private UsuarioRepository usuarioRepository;

    private static final Usuario USUARIO = new Usuario(1L, "neo", "hash", "ROLE_USER");

    private static DatosRespuestaTopico unTopico() {
        return new DatosRespuestaTopico(1L, "Titulo", "Mensaje", "neo", "Curso Java",
                LocalDateTime.now(), "NO_RESPONDIDO");
    }

    @Test
    void elListadoDeTopicosEsPublico() throws Exception {
        when(topicoService.listadoTopicos(any(Pageable.class)))
                .thenReturn(Page.empty());

        mvc.perform(get("/topicos"))
                .andExpect(status().isOk());
    }

    @Test
    void verUnTopicoEsPublico() throws Exception {
        when(topicoService.retornaDatosTopico(1L)).thenReturn(unTopico());

        mvc.perform(get("/topicos/1"))
                .andExpect(status().isOk());
    }

    @Test
    void publicarSinTokenDevuelve401() throws Exception {
        var cuerpo = objectMapper.writeValueAsString(
                new com.alura.foro.domain.topico.DatosRegistroTopico("Titulo", "Mensaje", 1L));

        mvc.perform(post("/topicos").contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                .andExpect(status().isUnauthorized());

        verify(topicoService, never()).registrarTopico(any(), any());
    }

    @Test
    void borrarSinTokenDevuelve401() throws Exception {
        mvc.perform(delete("/topicos/1"))
                .andExpect(status().isUnauthorized());

        verify(topicoService, never()).eliminarTopico(any(), any());
    }

    @Test
    void publicarConTokenFunciona() throws Exception {
        when(topicoService.registrarTopico(any(), any())).thenReturn(unTopico());
        var cuerpo = objectMapper.writeValueAsString(
                new com.alura.foro.domain.topico.DatosRegistroTopico("Titulo", "Mensaje", 1L));

        mvc.perform(post("/topicos")
                        .with(user(USUARIO))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(cuerpo))
                .andExpect(status().isCreated());
    }

    @Test
    void elAutorSaleDelTokenYNoDelCuerpoDeLaPeticion() throws Exception {
        when(topicoService.registrarTopico(any(), any())).thenReturn(unTopico());

        // Aunque el cliente mande un autorId, el controlador usa el id del principal.
        var cuerpoConAutorInyectado = """
                {"titulo":"Titulo","mensaje":"Mensaje","cursoId":1,"autorId":999}""";

        mvc.perform(post("/topicos")
                        .with(user(USUARIO))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(cuerpoConAutorInyectado))
                .andExpect(status().isCreated());

        verify(topicoService).registrarTopico(any(), org.mockito.ArgumentMatchers.eq(1L));
    }

    @Test
    void publicarSinTituloDevuelve400() throws Exception {
        var cuerpo = objectMapper.writeValueAsString(
                new com.alura.foro.domain.topico.DatosRegistroTopico("", "Mensaje", 1L));

        mvc.perform(post("/topicos")
                        .with(user(USUARIO))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(cuerpo))
                .andExpect(status().isBadRequest());
    }

    @Test
    void unTokenInvalidoDevuelve401() throws Exception {
        when(tokenService.getSubject("basura"))
                .thenThrow(new com.auth0.jwt.exceptions.JWTVerificationException("token inválido"));

        mvc.perform(get("/topicos").header("Authorization", "Bearer basura"))
                .andExpect(status().isUnauthorized());

        verify(usuarioRepository, never()).findByLogin(any());
    }

    @Test
    void listaVaciaDeTopicosSigueSiendo200() throws Exception {
        when(topicoService.listadoTopicos(any(Pageable.class)))
                .thenReturn(new org.springframework.data.domain.PageImpl<>(List.of()));

        mvc.perform(get("/topicos"))
                .andExpect(status().isOk());
    }
}
