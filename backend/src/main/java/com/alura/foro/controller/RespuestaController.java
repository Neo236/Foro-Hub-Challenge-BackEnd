package com.alura.foro.controller;

import com.alura.foro.domain.respuesta.DatosRegistroRespuesta;
import com.alura.foro.domain.respuesta.DatosRespuesta;
import com.alura.foro.domain.respuesta.RespuestaService;
import com.alura.foro.domain.usuario.Usuario;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
public class RespuestaController {

    @Autowired
    private RespuestaService respuestaService;

    @GetMapping("/topicos/{topicoId}/respuestas")
    public ResponseEntity<List<DatosRespuesta>> listarRespuestas(@PathVariable Long topicoId) {
        return ResponseEntity.ok(respuestaService.listarPorTopico(topicoId));
    }

    @PostMapping("/topicos/{topicoId}/respuestas")
    @Transactional
    public ResponseEntity<DatosRespuesta> agregarRespuesta(
            @PathVariable Long topicoId,
            @RequestBody @Valid DatosRegistroRespuesta datos,
            Authentication authentication,
            UriComponentsBuilder uriComponentsBuilder) {
        Usuario autor = (Usuario) authentication.getPrincipal();
        var respuesta = respuestaService.agregarRespuesta(topicoId, datos, autor.getId());
        URI url = uriComponentsBuilder.path("/topicos/{topicoId}/respuestas/{id}")
                .buildAndExpand(topicoId, respuesta.id()).toUri();
        return ResponseEntity.created(url).body(respuesta);
    }

    @PostMapping("/respuestas/{id}/solucion")
    @Transactional
    public ResponseEntity<DatosRespuesta> marcarComoSolucion(
            @PathVariable Long id,
            Authentication authentication) {
        Usuario usuario = (Usuario) authentication.getPrincipal();
        return ResponseEntity.ok(respuestaService.marcarComoSolucion(id, usuario));
    }
}
