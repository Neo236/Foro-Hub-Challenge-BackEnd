# ⚔️ StackQuest

![Java](https://img.shields.io/badge/Java-21-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.0-brightgreen.svg)
![React](https://img.shields.io/badge/React-19-61dafb.svg)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8.svg)
![MySQL](https://img.shields.io/badge/MySQL-8-blue.svg)

> 📦 **Repositorio:** `alura-challenge-stackquest` · Challenge Back End "Foro Hub" de **Alura Latam** · Programa **Oracle Next Education (ONE)**

**StackQuest** es una plataforma de comunidad para desarrolladores con estética retro-gaming: los tópicos son *misiones*, las categorías son *reinos* y ayudar a otros te da *XP* y *medallas*.

Nació como el **Challenge Back End "Foro Hub" de Alura Latam (Oracle Next Education)** y evolucionó a una aplicación full-stack: API REST con Spring Boot + frontend en React.

## 🗺️ Funcionalidades

| Área | Detalle |
| --- | --- |
| **Feed de aventuras** | Listado paginado de misiones con filtros por estado y por reino, misión diaria y mini-leaderboard. |
| **Reinos tecnológicos** | Explorador de categorías con estadísticas de misiones y exploradores por reino. |
| **Detalle de misión** | Hilo con respuestas, editor para responder y sistema de *Heroic Answers* (marcar solución, solo el autor). |
| **Perfil del aventurero** | Nivel y barra de XP calculados sobre estadísticas reales de la API, e inventario de medallas. |
| **Autenticación** | Registro + login con JWT stateless. Lectura pública, escritura autenticada. |

## 🏗️ Arquitectura

```
stackquest/
├── backend/    → API REST · Java 21 · Spring Boot 3.4 · Spring Security + JWT · Flyway · MySQL
├── frontend/   → SPA · React 19 · Vite · Tailwind CSS 4 · React Router 7
└── docker-compose.yml
```

* La API expone CRUD de tópicos, respuestas anidadas, cursos y perfil del usuario. Documentación interactiva con **Swagger UI** en `http://localhost:8080/swagger-ui.html`.
* El frontend consume la API vía proxy (`/api`): Vite en desarrollo, nginx en Docker. Sin URLs hardcodeadas.
* Tests de backend: unitarios (JUnit 5 + Mockito) e integración con **Testcontainers** (MySQL real en Docker).

## 🚀 Ejecución con Docker (recomendado)

```bash
docker compose up --build
```

| Servicio | URL |
| --- | --- |
| Frontend | http://localhost:8082 |
| API | http://localhost:8080 |
| Swagger | http://localhost:8080/swagger-ui.html |

## 🛠️ Ejecución en desarrollo

**Backend** (requiere MySQL local o `docker compose up db`):

```bash
cd backend
# Variables: DB_USER, DB_PASSWORD, JWT_SECRET (y opcionales DB_HOST/DB_PORT/DB_NAME)
./mvnw spring-boot:run
```

**Frontend:**

```bash
cd frontend
npm install
npm run dev   # http://localhost:5173 (proxya /api hacia localhost:8080)
```

**Tests del backend:**

```bash
cd backend
./mvnw test
```

## 🎮 Sistema de XP

| Acción | Recompensa |
| --- | --- |
| Publicar una misión | +50 XP |
| Responder | +20 XP |
| Respuesta aceptada como solución | +100 XP |

El nivel sube cada 200 XP. Las medallas (🗺️ Primera Misión, 🐛 Bug Hunter, ⚡ Syntax Master…) se desbloquean con hitos de actividad.

## 🧑‍💻 Autor

Desarrollado por **Lautaro "Neo" Mambrin** como parte de la formación Oracle Next Education (ONE) de Alura Latam.
