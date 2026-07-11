import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Rocket } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function NuevaMision() {
  const navigate = useNavigate();
  const { refrescarPerfil } = useAuth();
  const [cursos, setCursos] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cursoId, setCursoId] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api.listarCursos().then(setCursos).catch((e) => setError(e.message));
  }, []);

  const publicar = async (e) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const creado = await api.crearTopico({ titulo, mensaje, cursoId: Number(cursoId) });
      refrescarPerfil();
      navigate(`/mision/${creado.id}`);
    } catch (err) {
      setError(err.status === 409 ? 'Ya existe una misión idéntica (mismo título y mensaje).' : err.message);
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <header className="mb-6">
        <h1 className="title-pixel mb-2 text-base">Nueva misión</h1>
        <p className="text-sm text-slate-400">
          Describe tu problema con el máximo detalle posible: el botín (+50 XP) lo vale.
        </p>
      </header>

      <form onSubmit={publicar} className="panel-neon flex flex-col gap-5 p-6">
        <div>
          <label htmlFor="titulo" className="mb-1.5 block text-xs font-semibold text-slate-400">
            Título de la misión
          </label>
          <input
            id="titulo"
            type="text"
            className="input-quest"
            placeholder="Ej: ¿Cómo configuro JWT en Spring Security 6?"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            maxLength={200}
            required
          />
        </div>

        <div>
          <label htmlFor="reino" className="mb-1.5 block text-xs font-semibold text-slate-400">
            Reino (curso)
          </label>
          <select
            id="reino"
            className="input-quest cursor-pointer"
            value={cursoId}
            onChange={(e) => setCursoId(e.target.value)}
            required
          >
            <option value="" disabled>
              Elige el reino de esta misión…
            </option>
            {cursos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} · {c.categoria}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="mensaje" className="mb-1.5 block text-xs font-semibold text-slate-400">
            Descripción
          </label>
          <textarea
            id="mensaje"
            className="input-quest min-h-40 resize-y font-mono text-sm"
            placeholder={'Contexto, qué intentaste y qué esperabas que pasara.\nIncluye código o mensajes de error si los tienes.'}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            required
          />
        </div>

        {error && (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-400" role="alert">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" className="btn-ghost text-sm" onClick={() => navigate(-1)}>
            Cancelar
          </button>
          <button type="submit" className="btn-neon text-sm" disabled={enviando}>
            <Rocket size={15} aria-hidden /> {enviando ? 'Publicando…' : 'Lanzar misión'}
          </button>
        </div>
      </form>
    </div>
  );
}
