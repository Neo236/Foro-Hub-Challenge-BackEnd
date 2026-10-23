import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Map as MapIcon, X } from 'lucide-react';
import Sigil from '../components/Sigil';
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

// El guía del gremio TIPEA la misión del día (única animación de la página).
// Bajo prefers-reduced-motion aparece completa; el texto vive entero en el DOM (aria-label).
function GuiaTipeante({ texto }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setN(texto.length);
      return;
    }
    setN(0);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= texto.length) clearInterval(id);
    }, 26);
    return () => clearInterval(id);
  }, [texto]);
  return (
    <p className="mt-1 text-[15px] leading-relaxed text-bone">
      <span aria-hidden="true">{texto.slice(0, n)}</span>
      {n < texto.length && <span className="text-gold" aria-hidden="true">▌</span>}
      <span className="sr-only">{texto}</span>
    </p>
  );
}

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
      {/* Misión diaria = ventana de diálogo del gremio: un NPC que te habla */}
      <section
        className="panel-neon relative mb-8 flex flex-col gap-3 border-gold/50 p-5 sm:flex-row sm:items-center sm:justify-between"
        aria-label="Misión diaria"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-bone/25 bg-ink-abyss/50 text-gold" aria-hidden>
            <Sigil name="quest" size={22} />
          </span>
          <div>
            <p className="title-pixel text-base text-gold">MISIÓN DIARIA</p>
            <GuiaTipeante texto={misionDelDia()} />
          </div>
        </div>
        {!usuario && (
          <Link to="/login" className="btn-neon shrink-0 text-sm">
            Únete a la aventura
          </Link>
        )}
        <span className="blink-caret pointer-events-none absolute bottom-2 right-3 text-gold" aria-hidden>▼</span>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
        <main>
          {reino && (
            <button
              onClick={() => setSearchParams({})}
              className="mb-4 inline-flex items-center gap-2 rounded-sm border border-arcane/50 bg-arcane/10 px-3 py-1 text-xs font-medium text-arcane cursor-pointer hover:bg-arcane/20"
              title="Quitar filtro de reino"
            >
              Reino: {reino} <X size={12} aria-hidden />
            </button>
          )}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="title-pixel text-base text-bone">Feed de aventuras</h1>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">
              {FILTROS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFiltro(f.id)}
                  className={`rounded-sm border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    filtro === f.id
                      ? 'border-gold bg-gold/15 text-gold'
                      : 'border-bone/25 text-bone-dim hover:border-bone/50'
                  }`}
                >
                  {f.texto}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="panel-neon border-ember/50 p-5 text-sm text-ember" role="alert">
              No se pudo cargar el feed: {error}. ¿Está corriendo el backend?
            </div>
          )}

          {cargando && !error && (
            <p className="animate-pulse py-10 text-center font-mono text-sm text-bone-dim">
              Cargando misiones…
            </p>
          )}

          {!cargando && !error && topicos.length === 0 && (
            <div className="panel-neon p-8 text-center text-sm text-bone-dim">
              No hay misiones {filtro !== 'TODAS' ? 'con ese estado ' : ''}todavía.{' '}
              {usuario ? (
                <Link to="/nueva-mision" className="text-arcane hover:underline">
                  ¡Publica la primera!
                </Link>
              ) : (
                <Link to="/login" className="text-arcane hover:underline">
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
              <span className="font-mono text-bone-dim">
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
            <h2 className="mb-4 flex items-center gap-2 title-pixel text-sm text-gold">
              <Sigil name="trophy" size={16} /> Top aventureros
            </h2>
            {leaderboard.length === 0 ? (
              <p className="text-xs text-bone-dim">Aún no hay actividad.</p>
            ) : (
              <ol className="flex flex-col gap-3">
                {leaderboard.map(([autor, cantidad], i) => (
                  <li key={autor} className="flex items-center gap-3 text-sm">
                    <span className={`font-mono text-xs font-bold ${i === 0 ? 'text-gold' : 'text-bone-dim'}`}>
                      #{i + 1}
                    </span>
                    <span className="flex-1 truncate text-bone">{autor}</span>
                    <span className="flex items-center gap-1 font-mono text-xs text-arcane">
                      {cantidad} <Sigil name="map" size={12} />
                    </span>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-3 text-[11px] text-bone-dim">Por misiones publicadas en esta página del feed.</p>
          </section>

          <Link to="/reinos" className="panel-neon panel-neon-hover flex items-center gap-3 p-5">
            <MapIcon className="text-arcane" size={20} aria-hidden />
            <div>
              <p className="text-sm font-semibold text-bone">Reinos activos</p>
              <p className="text-xs text-bone-dim">Explora las tierras por tecnología</p>
            </div>
          </Link>
        </aside>
      </div>
    </div>
  );
}
