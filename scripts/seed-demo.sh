#!/usr/bin/env bash
# Carga el foro con datos de ejemplo para poder verlo con contenido.
# Uso: ./scripts/seed-demo.sh [url-del-backend]
set -euo pipefail

API="${1:-http://localhost:${BACKEND_PORT:-8080}}"
CLAVE="demo-clave-larga"

registrar() {
  curl -s -o /dev/null -X POST "$API/usuarios/registro" \
    -H 'Content-Type: application/json' \
    -d "{\"login\":\"$1\",\"clave\":\"$CLAVE\"}" || true
}

token_de() {
  curl -s -X POST "$API/login" -H 'Content-Type: application/json' \
    -d "{\"login\":\"$1\",\"clave\":\"$CLAVE\"}" |
    sed -n 's/.*"token":"\([^"]*\)".*/\1/p'
}

publicar() {  # $1=token $2=titulo $3=mensaje $4=cursoId -> imprime el id
  curl -s -X POST "$API/topicos" -H "Authorization: Bearer $1" \
    -H 'Content-Type: application/json' \
    -d "{\"titulo\":\"$2\",\"mensaje\":\"$3\",\"cursoId\":$4}" |
    sed -n 's/.*"id":\([0-9]*\).*/\1/p'
}

responder() {  # $1=token $2=topicoId $3=mensaje -> imprime el id de la respuesta
  curl -s -X POST "$API/topicos/$2/respuestas" -H "Authorization: Bearer $1" \
    -H 'Content-Type: application/json' -d "{\"mensaje\":\"$3\"}" |
    sed -n 's/.*"id":\([0-9]*\).*/\1/p'
}

marcar_solucion() {  # $1=token-del-autor-del-topico $2=respuestaId
  curl -s -o /dev/null -X POST "$API/respuestas/$2/solucion" -H "Authorization: Bearer $1"
}

echo "Sembrando datos en $API ..."

for u in neo malen tomi vale; do registrar "$u"; done

NEO=$(token_de neo)
MALEN=$(token_de malen)
TOMI=$(token_de tomi)
VALE=$(token_de vale)

if [[ -z "$NEO" ]]; then
  echo "No se pudo obtener un token. ¿Está levantado el backend en $API?" >&2
  exit 1
fi

# Resuelta: tiene respuesta marcada como solución
T1=$(publicar "$NEO" "Hibernate me tira 21 consultas para listar 10 topicos" \
  "Cada topico dispara un select extra para traer el autor y otro para el curso. Como evito el N+1 sin cargar todo en EAGER?" 1)
R1=$(responder "$MALEN" "$T1" "Es el N+1 clasico. Deja las relaciones en LAZY y pone @EntityGraph(attributePaths = {\\\"autor\\\", \\\"curso\\\"}) sobre la consulta del repositorio: Hibernate arma un solo select con los joins.")
responder "$TOMI" "$T1" "Tambien podes usar un JOIN FETCH en una @Query, pero con paginacion el EntityGraph se lleva mejor." >/dev/null
marcar_solucion "$NEO" "$R1"

# Resuelta
T2=$(publicar "$MALEN" "Diferencia entre 401 y 403 en Spring Security" \
  "Cuando mando una peticion sin token me devuelve 403 y yo esperaba un 401. Que estoy entendiendo mal?" 1)
R2=$(responder "$VALE" "$T2" "No entendes mal: sin un AuthenticationEntryPoint explicito, Spring usa Http403ForbiddenEntryPoint y todo lo no autenticado cae en 403. Configuralo en exceptionHandling y te devuelve 401.")
marcar_solucion "$MALEN" "$R2"

# En progreso: tiene respuestas pero ninguna marcada
T3=$(publicar "$TOMI" "Conviene usar useEffect para pedir datos en React 19?" \
  "Vi que ahora recomiendan otras cosas. Para un fetch simple al montar el componente, useEffect sigue estando bien?" 2)
responder "$NEO" "$T3" "Para un fetch simple sigue estando bien. Si el proyecto crece, mira React Query o el data loader de React Router: te resuelven cache y estados de carga." >/dev/null

# En progreso
T4=$(publicar "$VALE" "Mi contenedor no encuentra la base con localhost" \
  "Desde la app en Docker, DB_HOST=localhost no conecta, pero desde mi maquina si. Que me falta?" 3)
responder "$MALEN" "$T4" "Dentro del contenedor, localhost es el propio contenedor. Usa el nombre del servicio de compose (db) como host." >/dev/null

# Sin respuestas
publicar "$NEO" "Flyway: como saco una constraint que ya no aplica" \
  "Tengo un UNIQUE creado en V1 que choca con el borrado logico que agregue despues. Lo saco en una migracion nueva o edito la V1?" 5 >/dev/null

publicar "$TOMI" "Testcontainers vs H2 para tests de repositorio" \
  "H2 es mas rapido pero no es el motor real. Cuando conviene cada uno?" 5 >/dev/null

echo "Listo. Usuarios: neo, malen, tomi, vale (clave: $CLAVE)"
