package com.alura.foro.controller;

import com.alura.foro.domain.usuario.DatosPerfilUsuario;
import com.alura.foro.domain.usuario.DatosRegistroUsuario;
import com.alura.foro.domain.usuario.Usuario;
import com.alura.foro.domain.usuario.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/usuarios")
@Tag(name = "Usuarios", description = "Registro y perfil")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping("/registro")
    @Operation(
            summary = "Registrar una cuenta",
            description = "Endpoint público. La clave se guarda con BCrypt y la cuenta se crea como ROLE_USER.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Cuenta creada"),
            @ApiResponse(responseCode = "400", description = "Login o clave inválidos", content = @Content),
            @ApiResponse(responseCode = "409", description = "El login ya está en uso", content = @Content)
    })
    public ResponseEntity<String> registrarUsuario(@RequestBody @Valid DatosRegistroUsuario datos) {
        usuarioService.registrar(datos);
        return ResponseEntity.status(HttpStatus.CREATED).body("Usuario registrado exitosamente");
    }

    @GetMapping("/me")
    @SecurityRequirement(name = "bearer-jwt")
    @Operation(summary = "Ver el perfil propio", description = "Incluye los contadores que alimentan la gamificación.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Perfil del usuario del token"),
            @ApiResponse(responseCode = "401", description = "Falta el token o no es válido", content = @Content)
    })
    public ResponseEntity<DatosPerfilUsuario> perfilActual(@AuthenticationPrincipal Usuario usuario) {
        return ResponseEntity.ok(usuarioService.perfilDe(usuario));
    }
}
