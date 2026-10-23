package com.alura.foro.infra.springdoc;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Declara el esquema de seguridad para que Swagger UI muestre el botón "Authorize".
 * Sin esto, tener springdoc en el classpath alcanza para listar los endpoints, pero no
 * para probar ninguno que pida token: no hay dónde pegar el JWT.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI foroHubOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("StackQuest API — Foro Hub")
                        .version("1.0")
                        .description("""
                                API REST del foro. La lectura de tópicos es pública; publicar,
                                responder y moderar requieren un JWT.

                                Para probar los endpoints protegidos: registrate en
                                `POST /usuarios/registro`, pedí un token en `POST /login` y pegalo
                                en el botón **Authorize** (sin el prefijo `Bearer`).""")
                        .contact(new Contact().name("Lautaro Mambrin").url("https://github.com/Neo236"))
                        .license(new License().name("MIT").url("https://opensource.org/licenses/MIT")))
                .components(new Components()
                        .addSecuritySchemes("bearer-jwt", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Token devuelto por POST /login")));
    }
}
