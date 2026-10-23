-- V1 creó UNIQUE (titulo, mensaje) cuando el borrado todavía era físico. Desde que V2
-- agregó `activo`, el borrado es lógico y la fila sobrevive: volver a crear un tópico
-- borrado chocaba contra el índice y devolvía un 500.
--
-- La restricción no puede expresar la regla real ("no puede haber dos tópicos ACTIVOS
-- con el mismo título y mensaje"), porque no distingue activos de borrados. Esa regla
-- vive en TopicoService.registrarTopico, y el 409 lo devuelve RecursoDuplicadoException.
ALTER TABLE topicos DROP INDEX uc_titulo_mensaje;
