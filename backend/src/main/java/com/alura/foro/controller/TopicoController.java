package com.alura.foro.controller;

import com.alura.foro.domain.topico.*;
import com.alura.foro.domain.usuario.Usuario;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;

@RestController
@RequestMapping("/topicos")
public class TopicoController {

    @Autowired
    private TopicoService topicoService;

    @PostMapping
    @Transactional
    public ResponseEntity<DatosRespuestaTopico> registrarTopico(
            @RequestBody @Valid DatosRegistroTopico datosRegistroTopico,
            Authentication authentication,
            UriComponentsBuilder uriComponentsBuilder) {
        // El autor siempre es el usuario autenticado: nadie puede publicar a nombre de otro
        Usuario autor = (Usuario) authentication.getPrincipal();
        var datosRespuesta = topicoService.registrarTopico(datosRegistroTopico, autor.getId());
        URI url = uriComponentsBuilder.path("/topicos/{id}").buildAndExpand(datosRespuesta.id()).toUri();
        return ResponseEntity.created(url).body(datosRespuesta);
    }

    @GetMapping
    public ResponseEntity<Page<DatosRespuestaTopico>> listadoTopicos(
            @PageableDefault(size = 10, sort = {"fechaCreacion"}) Pageable paginacion) {
        return ResponseEntity.ok(topicoService.listadoTopicos(paginacion));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DatosRespuestaTopico> retornaDatosTopico(@PathVariable Long id) {
        return ResponseEntity.ok(topicoService.retornaDatosTopico(id));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<DatosRespuestaTopico> actualizarTopico(
            @PathVariable Long id,
            @RequestBody @Valid DatosActualizarTopico datosActualizarTopico,
            Authentication authentication) {

        if (!id.equals(datosActualizarTopico.id())) {
            return ResponseEntity.badRequest().build();
        }

        verificarAutorizacion(id, authentication);

        return ResponseEntity.ok(topicoService.actualizarTopico(id, datosActualizarTopico));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Void> eliminarTopico(@PathVariable Long id, Authentication authentication) {
        verificarAutorizacion(id, authentication);
        topicoService.eliminarTopico(id);
        return ResponseEntity.noContent().build();
    }

    private void verificarAutorizacion(Long topicoId, Authentication authentication) {
        Topico topico = topicoService.buscarTopicoActivo(topicoId);
        Usuario usuarioAutenticado = (Usuario) authentication.getPrincipal();

        boolean esAutor = topico.getAutor().getId().equals(usuarioAutenticado.getId());
        boolean esAdmin = authentication.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"));

        if (!esAutor && !esAdmin) {
            throw new AccessDeniedException("No tienes permisos para realizar esta acción");
        }
    }
}
