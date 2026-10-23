package com.alura.foro.controller;

import com.alura.foro.domain.topico.DatosActualizarTopico;
import com.alura.foro.domain.topico.DatosRegistroTopico;
import com.alura.foro.domain.topico.DatosRespuestaTopico;
import com.alura.foro.domain.topico.TopicoService;
import com.alura.foro.domain.usuario.Usuario;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;

@RestController
@RequestMapping("/topicos")
@Tag(name = "Tópicos", description = "Publicar, consultar, editar y borrar tópicos del foro")
public class TopicoController {

    private final TopicoService topicoService;

    public TopicoController(TopicoService topicoService) {
        this.topicoService = topicoService;
    }

    @PostMapping
    @SecurityRequirement(name = "bearer-jwt")
    @Operation(
            summary = "Publicar un tópico",
            description = "El autor siempre es el usuario del token: no se puede publicar a nombre de otro.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Tópico creado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos o curso inexistente", content = @Content),
            @ApiResponse(responseCode = "401", description = "Falta el token o no es válido", content = @Content),
            @ApiResponse(responseCode = "409", description = "Ya existe un tópico activo con ese título y mensaje", content = @Content)
    })
    public ResponseEntity<DatosRespuestaTopico> registrarTopico(
            @RequestBody @Valid DatosRegistroTopico datosRegistroTopico,
            @AuthenticationPrincipal Usuario autor,
            UriComponentsBuilder uriComponentsBuilder) {
        var datosRespuesta = topicoService.registrarTopico(datosRegistroTopico, autor.getId());
        URI url = uriComponentsBuilder.path("/topicos/{id}").buildAndExpand(datosRespuesta.id()).toUri();
        return ResponseEntity.created(url).body(datosRespuesta);
    }

    @GetMapping
    @Operation(
            summary = "Listar tópicos activos",
            description = "Endpoint público y paginado. Ordena por fecha de creación salvo que se indique otra cosa.")
    public ResponseEntity<Page<DatosRespuestaTopico>> listadoTopicos(
            @PageableDefault(size = 10, sort = {"fechaCreacion"}) Pageable paginacion) {
        return ResponseEntity.ok(topicoService.listadoTopicos(paginacion));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Ver un tópico", description = "Endpoint público.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Tópico encontrado"),
            @ApiResponse(responseCode = "404", description = "No existe o fue borrado", content = @Content)
    })
    public ResponseEntity<DatosRespuestaTopico> retornaDatosTopico(@PathVariable Long id) {
        return ResponseEntity.ok(topicoService.retornaDatosTopico(id));
    }

    @PutMapping("/{id}")
    @SecurityRequirement(name = "bearer-jwt")
    @Operation(summary = "Editar un tópico", description = "Solo el autor del tópico o un administrador.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Tópico actualizado"),
            @ApiResponse(responseCode = "400", description = "El id del cuerpo no coincide con el de la URL", content = @Content),
            @ApiResponse(responseCode = "403", description = "No sos el autor ni administrador", content = @Content),
            @ApiResponse(responseCode = "404", description = "No existe o fue borrado", content = @Content)
    })
    public ResponseEntity<DatosRespuestaTopico> actualizarTopico(
            @PathVariable Long id,
            @RequestBody @Valid DatosActualizarTopico datosActualizarTopico,
            @AuthenticationPrincipal Usuario solicitante) {

        if (!id.equals(datosActualizarTopico.id())) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(topicoService.actualizarTopico(id, datosActualizarTopico, solicitante));
    }

    @DeleteMapping("/{id}")
    @SecurityRequirement(name = "bearer-jwt")
    @Operation(
            summary = "Borrar un tópico",
            description = "Borrado lógico: el tópico deja de aparecer pero la fila se conserva. "
                    + "Solo el autor del tópico o un administrador.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Tópico borrado"),
            @ApiResponse(responseCode = "403", description = "No sos el autor ni administrador", content = @Content),
            @ApiResponse(responseCode = "404", description = "No existe o ya estaba borrado", content = @Content)
    })
    public ResponseEntity<Void> eliminarTopico(@PathVariable Long id, @AuthenticationPrincipal Usuario solicitante) {
        topicoService.eliminarTopico(id, solicitante);
        return ResponseEntity.noContent().build();
    }
}
