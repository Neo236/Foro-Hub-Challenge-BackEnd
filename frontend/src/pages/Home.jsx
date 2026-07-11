import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Sparkles, Trophy, ChevronLeft, ChevronRight, Map as MapIcon, X } from 'lucide-react';
import * as api from '../lib/api';
import { misionDelDia } from '../lib/gamificacion';
import { useAuth } from '../context/AuthContext';
import TopicoCard from '../components/TopicoCard';

const FILTROS = [
  { id: 'TODAS', texto: 'Todas' },
  { id: 'NO_RESPONDIDO', texto: 'Sin respuestas' },
  { id: 'NO_SOLUCIONADO', texto: 'En progreso' },
  { id: 'SOLUCIONADO', texto: 'Resueltas' },
];

export default function Home() {
  const { usuario } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const reino = searchParams.get('reino');
  const [pagina, setPagina] = useState(null);
  const [numPagina, setNumPagina] = useState(0);
  const [filtro, setFiltro] = useState('TODAS');
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    api
      .listarTopicos({ page: numPagina })
      .then((data) => activo && setPagina(data))
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [numPagina]);

  const topicos = useMemo(() => {
    let lista = pagina?.content ?? [];
    if (reino) lista = lista.filter((t) => t.curso === reino);
    return filtro === 'TODAS' ? lista : lista.filter((t) => t.status === filtro);
  }, [pagina, filtro, reino]);

  // Mini-leaderboard: aventureros con más misiones en esta página del feed
  const leaderboard = useMemo(() => {
    const conteo = new Map();
    for (const t of pagina?.content ?? []) {
      if (t.autor) conteo.set(t.autor, (conteo.get(t.autor) ?? 0) + 1);
    }
    return [...conteo.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [pagina]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Misión diaria */}
      <section
        className="panel-neon mb-8 flex flex-col gap-2 border-neon-amber/40 p-5 sm:flex-row sm:items-center sm:justify-between"
        aria-label="Misión diaria"
      >
        <div className="flex items-center gap-3">
          <Sparkles className="shrink-0 text-neon-amber" size={22} aria-hidden />
          <div>
            <p className="font-pixel text-[10px] uppercase tracking-wider text-neon-amber">Misión diaria</p>
            <p className="mt-1 text-sm text-slate-300">{misionDelDia()}</p>
          </div>
        </div>
        {!usuario && (
          <Link to="/login" className="btn-neon shrink-0 text-sm">
            Únete a la aventura
          </Link>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
        <main>
          {reino && (
            <button
              onClick={() => setSearchParams({})}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-neon-cyan/50 bg-neon-cyan/10 px-3 py-1 text-xs font-medium text-neon-cyan cursor-pointer hover:bg-neon-cyan/20"
              title="Quitar filtro de reino"
            >
              Reino: {reino} <X size={12} aria-hidden />
            </button>
          )}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="title-pixel text-base">Feed de aventuras</h1>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">
              {FILTROS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFiltro(f.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    filtro === f.id
                      ? 'border-neon-violet bg-neon-violet-strong/25 text-neon-violet'
                      : 'border-space-600 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  {f.texto}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="panel-neon border-red-500/40 p-5 text-sm text-red-400" role="alert">
              No se pudo cargar el feed: {error}. ¿Está corriendo el backend?
            </div>
          )}

          {cargando && !error && (
            <p className="animate-pulse py-10 text-center font-mono text-sm text-slate-500">
              Cargando misiones…
            </p>
          )}

          {!cargando && !error && topicos.length === 0 && (
            <div className="panel-neon p-8 text-center text-sm text-slate-400">
              No hay misiones {filtro !== 'TODAS' ? 'con ese estado ' : ''}todavía.{' '}
              {usuario ? (
                <Link to="/nueva-mision" className="text-neon-cyan hover:underline">
                  ¡Publica la primera!
                </Link>
              ) : (
                <Link to="/login" className="text-neon-cyan hover:underline">
                  Inicia sesión y publica la primera.
                </Link>
              )}
            </div>
          )}

          <div className="flex flex-col gap-4">
            {topicos.map((t) => (
              <TopicoCard key={t.id} topico={t} />
            ))}
          </div>

          {pagina && pagina.totalPages > 1 && (
            <nav className="mt-6 flex items-center justify-center gap-4 text-sm" aria-label="Paginación">
              <button
                className="btn-ghost !py-1.5"
                disabled={pagina.first}
                onClick={() => setNumPagina((n) => n - 1)}
              >
                <ChevronLeft size={16} aria-hidden /> Anterior
              </button>
              <span className="font-mono text-slate-400">
                {numPagina + 1} / {pagina.totalPages}
              </span>
              <button
                className="btn-ghost !py-1.5"
                disabled={pagina.last}
                onClick={() => setNumPagina((n) => n + 1)}
              >
                Siguiente <ChevronRight size={16} aria-hidden />
              </button>
            </nav>
          )}
        </main>

        <aside className="flex flex-col gap-6">
          <section className="panel-neon p-5" aria-label="Tabla de líderes">
            <h2 className="mb-4 flex items-center gap-2 font-pixel text-[10px] uppercase text-neon-amber">
              <Trophy size={14} aria-hidden /> Top aventureros
            </h2>
            {leaderboard.length === 0 ? (
              <p className="text-xs text-slate-500">Aún no hay actividad.</p>
            ) : (
              <ol className="flex flex-col gap-3">
                {leaderboard.map(([autor, cantidad], i) => (
                  <li key={autor} className="flex items-center gap-3 text-sm">
                    <span className={`font-pixel text-[10px] ${i === 0 ? 'text-neon-amber' : 'text-slate-500'}`}>
                      #{i + 1}
                    </span>
                    <span className="flex-1 truncate text-slate-300">{autor}</span>
                    <span className="font-mono text-xs text-neon-cyan">{cantidad} 🗺️</span>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-3 text-[10px] text-slate-600">Por misiones publicadas en esta página del feed.</p>
          </section>

          <Link to="/reinos" className="panel-neon panel-neon-hover flex items-center gap-3 p-5">
            <MapIcon className="text-neon-cyan" size={20} aria-hidden />
            <div>
              <p className="text-sm font-semibold text-slate-200">Reinos activos</p>
              <p className="text-xs text-slate-500">Explora las tierras por tecnología</p>
            </div>
          </Link>
        </aside>
      </div>
    </div>
  );
}
