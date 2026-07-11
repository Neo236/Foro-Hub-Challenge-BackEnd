// Cliente HTTP mínimo para la API de StackQuest (backend Foro Hub).
// En dev, Vite proxya /api -> localhost:8080; en Docker lo hace nginx.

const API_URL = import.meta.env.VITE_API_URL ?? '/api';
const TOKEN_KEY = 'stackquest_token';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

async function request(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    throw new ApiError(res.status, await extraerMensajeDeError(res));
  }
  if (res.status === 204) return null;

  const contentType = res.headers.get('content-type') ?? '';
  return contentType.includes('application/json') ? res.json() : res.text();
}

async function extraerMensajeDeError(res) {
  const porDefecto = `Error ${res.status}`;
  try {
    const texto = await res.text();
    if (!texto) return porDefecto;
    try {
      const data = JSON.parse(texto);
      if (Array.isArray(data)) {
        return data.map((e) => `${e.campo}: ${e.error}`).join(' · ');
      }
      return data.error ?? data.message ?? porDefecto;
    } catch {
      return texto;
    }
  } catch {
    return porDefecto;
  }
}

// --- Autenticación ---
export const login = (usuario, clave) =>
  request('/login', { method: 'POST', body: { login: usuario, clave } });

export const registrarse = (usuario, clave) =>
  request('/usuarios/registro', { method: 'POST', body: { login: usuario, clave } });

export const obtenerPerfil = () => request('/usuarios/me');

// --- Tópicos (misiones) ---
export const listarTopicos = ({ page = 0, size = 20, sort = 'fechaCreacion,desc' } = {}) =>
  request(`/topicos?page=${page}&size=${size}&sort=${sort}`);

export const obtenerTopico = (id) => request(`/topicos/${id}`);

export const crearTopico = ({ titulo, mensaje, cursoId }) =>
  request('/topicos', { method: 'POST', body: { titulo, mensaje, cursoId } });

// --- Respuestas ---
export const listarRespuestas = (topicoId) => request(`/topicos/${topicoId}/respuestas`);

export const responderTopico = (topicoId, mensaje) =>
  request(`/topicos/${topicoId}/respuestas`, { method: 'POST', body: { mensaje } });

export const marcarSolucion = (respuestaId) =>
  request(`/respuestas/${respuestaId}/solucion`, { method: 'POST' });

// --- Cursos (reinos) ---
export const listarCursos = () => request('/cursos');
