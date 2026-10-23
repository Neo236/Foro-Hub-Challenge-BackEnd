# ⚔️ StackQuest

[![CI](https://github.com/Neo236/alura-challenge-forohub/actions/workflows/ci.yml/badge.svg)](https://github.com/Neo236/alura-challenge-forohub/actions/workflows/ci.yml)
![Java](https://img.shields.io/badge/Java-21-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.0-brightgreen.svg)
![React](https://img.shields.io/badge/React-19-61dafb.svg)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8.svg)
![MySQL](https://img.shields.io/badge/MySQL-8-blue.svg)

> Challenge Back End "Foro Hub" de **Alura Latam** · Programa **Oracle Next Education (ONE)**

**StackQuest** es una plataforma de comunidad para desarrolladores con estética retro-gaming: los
tópicos son *misiones*, las categorías son *reinos* y ayudar a otros te da *XP* y *medallas*.

Nació como el Challenge Back End "Foro Hub" y evolucionó a una aplicación full-stack: API REST con
Spring Boot y frontend en React.

![Feed de misiones de StackQuest](docs/captura-feed.png)

### 🎮 [Ver la portada del proyecto](https://neo236.github.io/alura-challenge-forohub/)

Un recorrido de una página por StackQuest —capturas, misiones, la API y cómo levantarlo—
para conocerlo sin clonar nada.

## 🗺️ Funcionalidades

| Área | Detalle |
| --- | --- |
| **Feed de aventuras** | Listado paginado de misiones con filtros por estado y por reino, misión diaria y mini-leaderboard. |
| **Reinos tecnológicos** | Explorador de categorías con estadísticas de misiones y exploradores por reino. |
| **Detalle de misión** | Hilo con respuestas, editor para responder y sistema de *Heroic Answers* (marcar solución, solo el autor). |
| **Perfil del aventurero** | Nivel y barra de XP calculados sobre estadísticas reales de la API, e inventario de medallas. |
| **Autenticación** | Registro + login con JWT stateless. Lectura pública, escritura autenticada. |

Una misión resuelta, con su respuesta aceptada destacada:

![Detalle de una misión con la solución aceptada](docs/captura-detalle.png)

## 🚀 Ejecución con Docker

```bash
./scripts/setup-env.sh      # genera .env con secretos aleatorios
docker compose up --build
```

| Servicio | URL |
| --- | --- |
| Frontend | http://localhost:8082 |
| API | http://localhost:8080 |
| Swagger | http://localhost:8080/swagger-ui.html |

¿Querés verlo con contenido en lugar de un foro vacío?

```bash
./scripts/seed-demo.sh      # crea usuarios, misiones y respuestas de ejemplo
```

### Sobre los secretos

`docker compose up` falla si no existen `JWT_SECRET` y `DB_PASSWORD`, y eso es a propósito: no hay
valores por defecto. Una clave de firma conocida deja que cualquiera se emita un token de
administrador, así que preferimos que la aplicación no arranque antes que arrancar insegura.
`setup-env.sh` los genera con `openssl`; `.env` no se versiona.

## 📖 API

La documentación es interactiva y se puede *usar*: el botón **Authorize** acepta el JWT que devuelve
`POST /login`, así que los endpoints protegidos se prueban desde el navegador.

![Swagger UI con el botón Authorize](docs/captura-swagger.png)

| Método | Endpoint | Acceso |
| --- | --- | --- |
| `POST` | `/usuarios/registro` | Público |
| `POST` | `/login` | Público |
| `GET` | `/topicos` | Público, paginado |
| `GET` | `/topicos/{id}` | Público |
| `GET` | `/topicos/{id}/respuestas` | Público |
| `GET` | `/cursos` | Público |
| `POST` | `/topicos` | Autenticado |
| `PUT` `DELETE` | `/topicos/{id}` | Autor o administrador |
| `POST` | `/topicos/{id}/respuestas` | Autenticado |
| `POST` | `/respuestas/{id}/solucion` | Autor del tópico o administrador |
| `GET` | `/usuarios/me` | Autenticado |

## 🏗️ Arquitectura

```
stackquest/
├── backend/    → API REST · Java 21 · Spring Boot 3.4 · Spring Security + JWT · Flyway · MySQL
├── frontend/   → SPA · React 19 · Vite · Tailwind CSS 4 · React Router 7
├── scripts/    → generación de secretos y datos de ejemplo
└── docker-compose.yml
```

El frontend consume la API vía proxy (`/api`): Vite en desarrollo, nginx en Docker. Sin URLs
hardcodeadas.

## 🧪 Tests

```bash
cd backend
./mvnw test
```

Unitarios con JUnit 5 y Mockito, un test de seguridad con MockMvc que verifica el contrato HTTP
(qué se lee sin cuenta y qué exige token) y uno de integración que levanta **MySQL real con
Testcontainers** y corre las migraciones de Flyway de punta a punta.

> El test de Testcontainers necesita un Docker corriendo. Sin él, ese test falla y el resto pasa.

## 🔍 Decisiones de diseño

**El autor sale del token, nunca del cuerpo de la petición.** `POST /topicos` toma el autor del
principal autenticado. Si viniera en el JSON, cualquiera podría publicar a nombre de otro.

**Los permisos viven en el servicio, no en el controlador.** Así el chequeo y la modificación
ocurren en la misma transacción, y la regla ("solo el autor o un administrador") se puede testear
sin levantar el contexto web.

**Las transacciones se abren en el servicio.** Un `@Transactional` en el controlador hace que el
dirty checking de una entidad dependa de que el llamador haya abierto la transacción: el límite
transaccional es una decisión del dominio, no del transporte.

**Los listados traen autor y curso en el mismo `select`.** Las relaciones son `LAZY` y las consultas
declaran `@EntityGraph`. Con el `EAGER` por defecto, una página de 10 tópicos disparaba 21 consultas.

**El borrado es lógico y la restricción de la base se fue.** V1 creó un `UNIQUE (titulo, mensaje)`
cuando el borrado todavía era físico. Desde que existe `activo`, la fila sobrevive al borrado y
recrear un tópico chocaba contra el índice: 500. La regla real ("no puede haber dos tópicos
*activos* iguales") no se puede expresar en ese índice, así que la migración V4 lo elimina y la regla
vive en el servicio, que devuelve 409.

**Un anónimo recibe 401, no 403.** Sin un `AuthenticationEntryPoint` explícito, Spring Security usa
`Http403ForbiddenEntryPoint` y devuelve 403 a quien ni siquiera se identificó. El 403 significa "sé
quién sos y no podés"; para alguien sin token corresponde 401.

**La base no se publica al host.** Solo es alcanzable desde la red de compose, y la aplicación se
conecta con un usuario con permisos únicamente sobre su esquema: la cuenta root tiene una clave
aleatoria que nadie conoce ni necesita.

## 🎮 Sistema de XP

| Acción | Recompensa |
| --- | --- |
| Publicar una misión | +50 XP |
| Responder | +20 XP |
| Respuesta aceptada como solución | +100 XP |

El nivel sube cada 200 XP. Las medallas (🗺️ Primera Misión, 🐛 Bug Hunter, ⚡ Syntax Master…) se
desbloquean con hitos de actividad.

## 🧑‍💻 Autor

Desarrollado por **Lautaro "Neo" Mambrin** como parte de la formación Oracle Next Education (ONE)
de Alura Latam.
