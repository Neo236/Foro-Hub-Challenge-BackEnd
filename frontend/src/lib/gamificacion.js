// Reglas de gamificación de StackQuest (calculadas en el cliente a partir
// de las estadísticas reales que expone la API en /usuarios/me).

export const XP_POR_TOPICO = 50;
export const XP_POR_RESPUESTA = 20;
export const XP_POR_SOLUCION = 100;
export const XP_POR_NIVEL = 200;

export function calcularXp({ topicosCreados = 0, respuestasEscritas = 0, solucionesAceptadas = 0 }) {
  return (
    topicosCreados * XP_POR_TOPICO +
    respuestasEscritas * XP_POR_RESPUESTA +
    solucionesAceptadas * XP_POR_SOLUCION
  );
}

export function calcularNivel(xp) {
  return Math.floor(xp / XP_POR_NIVEL) + 1;
}

export function progresoNivel(xp) {
  return (xp % XP_POR_NIVEL) / XP_POR_NIVEL;
}

export const MEDALLAS = [
  {
    id: 'primer-quest',
    nombre: 'Primera Misión',
    descripcion: 'Publicaste tu primer tópico',
    sigilo: 'map',
    desbloqueada: (s) => s.topicosCreados >= 1,
  },
  {
    id: 'bug-hunter',
    nombre: 'Bug Hunter',
    descripcion: 'Escribiste 5 respuestas',
    sigilo: 'bug',
    desbloqueada: (s) => s.respuestasEscritas >= 5,
  },
  {
    id: 'syntax-master',
    nombre: 'Syntax Master',
    descripcion: '3 de tus respuestas fueron aceptadas como solución',
    sigilo: 'bolt',
    desbloqueada: (s) => s.solucionesAceptadas >= 3,
  },
  {
    id: 'explorador',
    nombre: 'Explorador de Reinos',
    descripcion: 'Publicaste 5 tópicos',
    sigilo: 'castle',
    desbloqueada: (s) => s.topicosCreados >= 5,
  },
  {
    id: 'heroe',
    nombre: 'Héroe del Stack',
    descripcion: '10 soluciones aceptadas',
    sigilo: 'trophy',
    desbloqueada: (s) => s.solucionesAceptadas >= 10,
  },
];

// Misión diaria rotativa (una por día de la semana)
const MISIONES_DIARIAS = [
  'Responde un tópico sin solución y gana 20 XP',
  'Publica una misión en el reino que menos conozcas (+50 XP)',
  'Consigue que una respuesta tuya sea marcada como solución (+100 XP)',
  'Explora un reino nuevo y deja una respuesta (+20 XP)',
  'Ayuda a un aventurero novato respondiendo su primera misión (+20 XP)',
  'Publica una misión con un ejemplo de código reproducible (+50 XP)',
  'Revisa tus misiones abiertas y marca la mejor solución (+30 XP)',
];

export function misionDelDia(fecha = new Date()) {
  return MISIONES_DIARIAS[fecha.getDay()];
}
