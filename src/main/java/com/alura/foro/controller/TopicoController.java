package com.alura.foro.controller;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import com.alura.foro.domain.topico.*;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;
import org.springframework.web.bind.annotation.PathVariable;
import java.net.URI;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;

@RestController
@RequestMapping("/topicos")
public class TopicoController {

    @Autowired
    private TopicoRepository topicoRepository;

    @PostMapping
    public ResponseEntity<DatosRespuestaTopico> registrarTopico(@RequestBody @Valid DatosRegistroTopico datosRegistroTopico, UriComponentsBuilder uriComponentsBuilder) {

        // Regla de negocio: No permitir tópicos duplicados
        if (topicoRepository.existsByTituloAndMensaje(datosRegistroTopico.titulo(), datosRegistroTopico.mensaje())) {
            return ResponseEntity.badRequest().build();
            // Más adelante manejaremos los errores de forma global para enviar un mensaje más claro
        }

        Topico topico = topicoRepository.save(new Topico(datosRegistroTopico));

        DatosRespuestaTopico datosRespuesta = new DatosRespuestaTopico(topico);

        // Construimos la URL donde se podrá acceder a este nuevo tópico (ej. /topicos/1)
        URI url = uriComponentsBuilder.path("/topicos/{id}").buildAndExpand(topico.getId()).toUri();

        return ResponseEntity.created(url).body(datosRespuesta);
    }
    @GetMapping
    public ResponseEntity<Page<DatosRespuestaTopico>> listadoTopicos(
            @PageableDefault(size = 10, sort = {"fechaCreacion"}) Pageable paginacion) {

        // Obtenemos los tópicos y los mapeamos directamente al DTO de respuesta
        Page<DatosRespuestaTopico> page = topicoRepository.findAll(paginacion)
                .map(DatosRespuestaTopico::new);

        return ResponseEntity.ok(page);
    }
    @GetMapping("/{id}")
    public ResponseEntity<DatosRespuestaTopico> retornaDatosTopico(@PathVariable Long id) {

        // Buscamos el tópico por ID. Si no existe, lanza una excepción (que manejaremos luego).
        Topico topico = topicoRepository.getReferenceById(id);

        var datosTopico = new DatosRespuestaTopico(topico);

        return ResponseEntity.ok(datosTopico);
    }
    @PutMapping("/{id}")
    @Transactional // IMPORTANTE: Para que JPA guarde los cambios automáticamente al final del método
    public ResponseEntity<DatosRespuestaTopico> actualizarTopico(
            @PathVariable Long id,
            @RequestBody @Valid DatosActualizarTopico datosActualizarTopico) {

        // Opcional: Validar que el ID del path coincida con el del body
        if (!id.equals(datosActualizarTopico.id())) {
            return ResponseEntity.badRequest().build();
        }

        // Buscar el tópico
        var topicoOptional = topicoRepository.findById(id);

        if (topicoOptional.isPresent()) {
            var topico = topicoOptional.get();
            topico.actualizarDatos(datosActualizarTopico);

            return ResponseEntity.ok(new DatosRespuestaTopico(topico));
        }

        return ResponseEntity.notFound().build(); // Devuelve 404 si no existe
    }
    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity eliminarTopico(@PathVariable Long id) {
        var topicoOptional = topicoRepository.findById(id);

        if (topicoOptional.isPresent()) {
            topicoRepository.deleteById(id);
            return ResponseEntity.noContent().build(); // Devuelve 204 No Content en éxito
        }

        return ResponseEntity.notFound().build();
    }
}