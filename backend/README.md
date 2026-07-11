# Foro Hub API REST 🚀

Bienvenido a **Foro Hub API**, un desafío Backend desarrollado como parte de la formación de Alura Latam. Esta aplicación es una API RESTful construida con Java y Spring Boot que simula el funcionamiento interno de un foro de discusiones, permitiendo a los usuarios autenticados crear, leer, actualizar y eliminar (CRUD) tópicos.

## 🛠️ Tecnologías Utilizadas

El proyecto está desarrollado con las herramientas más modernas del ecosistema Java:

* **Java 21**
* **Spring Boot 3.4.0**
* **Spring Data JPA** (Persistencia y abstracción de base de datos)
* **Spring Security & JWT (Auth0)** (Autenticación y Autorización stateless)
* **Flyway** (Control de versiones y migraciones de base de datos)
* **MySQL 8** (Base de datos relacional)
* **Lombok** (Reducción de código boilerplate)
* **Hibernate Validator** (Validación de reglas de negocio)

## ⚙️ Funcionalidades Implementadas

* **Autenticación:** Registro de usuarios y login con tokens JWT. La lectura del foro es pública; crear, editar o eliminar contenido requiere autenticación.
* **CRUD de Tópicos:**
    * `POST /topicos`: Creación de tópicos (el autor se toma del token, con validación y prevención de duplicados).
    * `GET /topicos`: Listado paginado y ordenado de tópicos activos (público).
    * `GET /topicos/{id}`: Detalle de un tópico específico (público).
    * `PUT /topicos/{id}`: Actualización (solo autor o admin).
    * `DELETE /topicos/{id}`: Eliminación lógica (solo autor o admin).
* **Respuestas:**
    * `GET /topicos/{id}/respuestas`: Listado de respuestas de un tópico (público).
    * `POST /topicos/{id}/respuestas`: Responder un tópico.
    * `POST /respuestas/{id}/solucion`: Marcar una respuesta como solución (solo el autor del tópico).
* **Usuarios y Cursos:**
    * `POST /usuarios/registro`: Alta de usuario (público).
    * `GET /usuarios/me`: Perfil del usuario autenticado con estadísticas.
    * `GET /cursos`: Listado de cursos/categorías (público).
* **Manejo Global de Excepciones:** Respuestas JSON limpias para errores 400, 401, 403, 404 y 409 (ocultando stack traces).
* **CORS configurable** para consumir la API desde un frontend (variable `CORS_ALLOWED_ORIGINS`).
* **Tests:** Unitarios con JUnit 5 + Mockito e integración con Testcontainers (MySQL).

## 🚀 Cómo ejecutar el proyecto localmente

### 1. Prerrequisitos
* Tener instalado Java JDK 21 o superior.
* Tener instalado MySQL Server 8+.
* Maven para la gestión de dependencias.

### 2. Configurar la Base de Datos
Crea una base de datos vacía en tu gestor de MySQL:
```sql
CREATE DATABASE forohub_api CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
### 3. Variables de Entorno
Por seguridad, las credenciales no están hardcodeadas en el proyecto. Debes configurar las siguientes variables de entorno en tu IDE o sistema antes de ejecutar:

* `DB_USER`: Tu usuario de MySQL (ej. `root`).
* `DB_PASSWORD`: Tu contraseña de MySQL.
* `DB_NAME`: `forohub_api`
* `DB_HOST`: `localhost`
* `DB_PORT`: `3306`
* `JWT_SECRET`: Una clave secreta y segura para firmar los tokens (ej. `mi_clave_secreta_super_larga`).

### 4. Ejecución
Al ejecutar la aplicación, **Flyway** se encargará automáticamente de crear las tablas `usuarios` y `topicos` mediante las migraciones ubicadas en `src/main/resources/db/migration`.

## 🔐 Pruebas y Uso (Insomnia / Postman)
Crea un usuario mediante la API:

```
POST /usuarios/registro
{ "login": "admin@forohub.com", "clave": "123456" }
```

Luego, realiza una petición `POST` a `/login` con esas credenciales. La API devolverá un token JWT. Copia este token y úsalo como **Bearer Token** en los *Headers* de Autorización para acceder a los endpoints de escritura.

También puedes explorar la API con Swagger UI en `http://localhost:8080/swagger-ui.html`.

---
*Desarrollado para el Challenge Back End de Alura Latam.*