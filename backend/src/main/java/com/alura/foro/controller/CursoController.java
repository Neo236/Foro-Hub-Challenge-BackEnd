package com.alura.foro.controller;

import com.alura.foro.domain.curso.CursoRepository;
import com.alura.foro.domain.curso.DatosCurso;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/cursos")
@Tag(name = "Cursos", description = "Categorías bajo las que se publican los tópicos")
public class CursoController {

    private final CursoRepository cursoRepository;

    public CursoController(CursoRepository cursoRepository) {
        this.cursoRepository = cursoRepository;
    }

    @GetMapping
    @Operation(
            summary = "Listar los cursos disponibles",
            description = "Endpoint público. El id que devuelve es el que pide POST /topicos.")
    public ResponseEntity<List<DatosCurso>> listarCursos() {
        var cursos = cursoRepository.findAll().stream().map(DatosCurso::new).toList();
        return ResponseEntity.ok(cursos);
    }
}
