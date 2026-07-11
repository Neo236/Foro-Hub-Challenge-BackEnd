import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Crown, Send, ShieldCheck } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import EstadoBadge from '../components/EstadoBadge';
import { fechaRelativa } from '../components/TopicoCard';

function Avatar({ nombre, destacado = false }) {
  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
        destacado ? 'bg-neon-green/30 text-neon-green' : 'bg-neon-violet-strong/30 text-neon-violet'
      }`}
      aria-hidden
    >
      {nombre?.charAt(0).toUpperCase() ?? '?'}
    </span>
  );
}

export default function DetalleMision() {
  const { id } = useParams();
  const { usuario, refrescarPerfil } = useAuth();
  const [topico, setTopico] = useState(null);
  const [respuestas, setRespuestas] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState(null);
  const [errorRespuesta, setErrorRespuesta] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [t, r] = await Promise.all([api.obtenerTopico(id), api.listarRespuestas(id)]);
      setTopico(t);
      setRespuestas(r);
    } catch (e) {
      setError(e.status === 404 ? 'Esta misión no existe o fue eliminada.' : e.message);
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const responder = async (e) => {
    e.preventDefault();
    setErrorRespuesta(null);
    setEnviando(true);
    try {
      await api.responderTopico(id, mensaje);
      setMensaje('');
      await cargar();
      refrescarPerfil();
    } catch (err) {
      setErrorRespuesta(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const marcarComoSolucion = async (respuestaId) => {
    setErrorRespuesta(null);
    try {
      await api.marcarSolucion(respuestaId);
      await cargar();
    } catch (err) {
      setErrorRespuesta(err.message);
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="panel-neon border-red-500/40 p-6 text-sm text-red-400" role="alert">{error}</p>
        <Link to="/" className="btn-ghost mt-6">Volver al feed</Link>
      </div>
    );
  }

  if (!topico) {
    return (
      <p className="animate-pulse py-20 text-center font-mono text-sm text-slate-500">Cargando misión…</p>
    );
  }

  const esAutorDelTopico = usuario?.login === topico.autor;
  const haySolucion = respuestas.some((r) => r.solucion);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Miga de pan: ruta de la misión */}
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-slate-500" aria-label="Ruta de la misión">
        <Link to="/" className="hover:text-neon-cyan">Feed</Link>
        <ChevronRight size={12} aria-hidden />
        <Link to="/reinos" className="hover:text-neon-cyan">{topico.curso}</Link>
        <ChevronRight size={12} aria-hidden />
        <span className="truncate text-slate-400">{topico.titulo}</span>
      </nav>

      {/* Tópico */}
      <article className="panel-neon p-6">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h1 className="text-xl font-bold leading-snug text-slate-100">{topico.titulo}</h1>
          <EstadoBadge estado={topico.status} />
        </div>
        <p className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-300">{topico.mensaje}</p>
        <footer className="mt-5 flex items-center gap-3 border-t border-space-700 pt-4 text-xs text-slate-500">
          <Avatar nombre={topico.autor} />
          <div>
            <p className="font-semibold text-slate-300">{topico.autor}</p>
            <p>{fechaRelativa(topico.fechaCreacion)}</p>
          </div>
        </footer>
      </article>

      {/* Respuestas */}
      <section className="mt-8" aria-label="Respuestas">
        <h2 className="title-pixel mb-4 text-xs">
          {respuestas.length} respuesta{respuestas.length === 1 ? '' : 's'}
        </h2>

        <div className="flex flex-col gap-4">
          {respuestas.map((r) => (
            <article
              key={r.id}
              className={`panel-neon p-5 ${r.solucion ? 'border-neon-green/60' : ''}`}
            >
              {r.solucion && (
                <p className="mb-3 flex items-center gap-2 font-pixel text-[10px] uppercase text-neon-green">
                  <Crown size={14} aria-hidden /> Heroic Answer · Solución aceptada
                </p>
              )}
              <p className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-300">{r.mensaje}</p>
              <footer className="mt-4 flex items-center justify-between gap-3 border-t border-space-700 pt-3 text-xs text-slate-500">
                <span className="flex items-center gap-2">
                  <Avatar nombre={r.autor} destacado={r.solucion} />
                  <span className="font-semibold text-slate-300">{r.autor}</span>
                  <span>· {fechaRelativa(r.fechaCreacion)}</span>
                </span>
                {esAutorDelTopico && !haySolucion && (
                  <button
                    onClick={() => marcarComoSolucion(r.id)}
                    className="btn-ghost !px-3 !py-1 text-[11px] hover:!border-neon-green/60 hover:!text-neon-green"
                    title="Marcar esta respuesta como la solución"
                  >
                    <ShieldCheck size={13} aria-hidden /> Marcar solución
                  </button>
                )}
              </footer>
            </article>
          ))}
        </div>

        {respuestas.length === 0 && (
          <p className="panel-neon p-6 text-center text-sm text-slate-500">
            Nadie ha respondido aún. ¡Sé el héroe de esta misión!
          </p>
        )}

        {/* Editor de respuesta */}
        {usuario ? (
          <form onSubmit={responder} className="panel-neon mt-6 p-5">
            <label htmlFor="respuesta" className="mb-2 block text-xs font-semibold text-slate-400">
              Tu respuesta
            </label>
            <textarea
              id="respuesta"
              className="input-quest min-h-28 resize-y font-mono text-sm"
              placeholder="Comparte tu solución… (puedes incluir código)"
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              required
            />
            {errorRespuesta && (
              <p className="mt-2 text-xs text-red-400" role="alert">{errorRespuesta}</p>
            )}
            <div className="mt-3 flex justify-end">
              <button type="submit" className="btn-neon text-sm" disabled={enviando || !mensaje.trim()}>
                <Send size={15} aria-hidden /> {enviando ? 'Enviando…' : 'Responder (+20 XP)'}
              </button>
            </div>
          </form>
        ) : (
          <p className="panel-neon mt-6 p-5 text-center text-sm text-slate-400">
            <Link to="/login" state={{ desde: `/mision/${id}` }} className="text-neon-cyan hover:underline">
              Inicia sesión
            </Link>{' '}
            para responder esta misión y ganar XP.
          </p>
        )}
      </section>
    </div>
  );
}
