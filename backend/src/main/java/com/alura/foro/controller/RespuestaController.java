package com.alura.foro.controller;

import com.alura.foro.domain.respuesta.DatosRegistroRespuesta;
import com.alura.foro.domain.respuesta.DatosRespuesta;
import com.alura.foro.domain.respuesta.RespuestaService;
import com.alura.foro.domain.usuario.Usuario;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@Tag(name = "Respuestas", description = "Responder tópicos y marcar la solución")
public class RespuestaController {

    private final RespuestaService respuestaService;

    public RespuestaController(RespuestaService respuestaService) {
        this.respuestaService = respuestaService;
    }

    @GetMapping("/topicos/{topicoId}/respuestas")
    @Operation(summary = "Listar las respuestas de un tópico", description = "Endpoint público.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Respuestas del tópico, de la más vieja a la más nueva"),
            @ApiResponse(responseCode = "404", description = "El tópico no existe o fue borrado", content = @Content)
    })
    public ResponseEntity<List<DatosRespuesta>> listarRespuestas(@PathVariable Long topicoId) {
        return ResponseEntity.ok(respuestaService.listarPorTopico(topicoId));
    }

    @PostMapping("/topicos/{topicoId}/respuestas")
    @SecurityRequirement(name = "bearer-jwt")
    @Operation(
            summary = "Responder un tópico",
            description = "Deja el tópico en NO_SOLUCIONADO si todavía no tenía respuestas.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Respuesta publicada"),
            @ApiResponse(responseCode = "400", description = "Mensaje inválido", content = @Content),
            @ApiResponse(responseCode = "401", description = "Falta el token o no es válido", content = @Content),
            @ApiResponse(responseCode = "404", description = "El tópico no existe o fue borrado", content = @Content)
    })
    public ResponseEntity<DatosRespuesta> agregarRespuesta(
            @PathVariable Long topicoId,
            @RequestBody @Valid DatosRegistroRespuesta datos,
            @AuthenticationPrincipal Usuario autor,
            UriComponentsBuilder uriComponentsBuilder) {
        var respuesta = respuestaService.agregarRespuesta(topicoId, datos, autor.getId());
        URI url = uriComponentsBuilder.path("/topicos/{topicoId}/respuestas/{id}")
                .buildAndExpand(topicoId, respuesta.id()).toUri();
        return ResponseEntity.created(url).body(respuesta);
    }

    @PostMapping("/respuestas/{id}/solucion")
    @SecurityRequirement(name = "bearer-jwt")
    @Operation(
            summary = "Marcar una respuesta como solución",
            description = "Solo el autor del tópico o un administrador. Deja el tópico en SOLUCIONADO.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Respuesta marcada como solución"),
            @ApiResponse(responseCode = "401", description = "Falta el token o no es válido", content = @Content),
            @ApiResponse(responseCode = "403", description = "No sos el autor del tópico ni administrador", content = @Content),
            @ApiResponse(responseCode = "404", description = "La respuesta no existe", content = @Content)
    })
    public ResponseEntity<DatosRespuesta> marcarComoSolucion(
            @PathVariable Long id,
            @AuthenticationPrincipal Usuario usuario) {
        return ResponseEntity.ok(respuestaService.marcarComoSolucion(id, usuario));
    }
}
