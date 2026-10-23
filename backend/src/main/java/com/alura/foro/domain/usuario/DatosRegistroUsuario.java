package com.alura.foro.domain.usuario;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DatosRegistroUsuario(
        @NotBlank
        @Size(min = 3, max = 100)
        @Pattern(regexp = "^[a-zA-Z0-9._-]+$", message = "solo puede tener letras, números, punto, guión y guión bajo")
        @Schema(description = "Nombre de usuario público", example = "neo236")
        String login,

        // El máximo no es capricho: BCrypt ignora todo lo que pase de 72 bytes, así que
        // aceptar claves más largas daría una falsa sensación de seguridad.
        @NotBlank
        @Size(min = 8, max = 72, message = "debe tener entre 8 y 72 caracteres")
        @Schema(description = "Mínimo 8 caracteres. Se guarda con BCrypt.", example = "una-clave-larga")
        String clave
) {
}
