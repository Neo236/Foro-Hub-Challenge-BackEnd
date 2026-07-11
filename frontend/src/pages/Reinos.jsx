import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Castle, Users, Scroll } from 'lucide-react';
import * as api from '../lib/api';

// Iconos por categoría de reino
const ICONOS_CATEGORIA = {
  Backend: '⚙️',
  Frontend: '🎨',
  DevOps: '🐳',
  Cloud: '☁️',
  Datos: '🗄️',
};

export default function Reinos() {
  const [cursos, setCursos] = useState([]);
  const [topicos, setTopicos] = useState([]);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    Promise.all([api.listarCursos(), api.listarTopicos({ size: 100 })])
      .then(([listaCursos, paginaTopicos]) => {
        if (!activo) return;
        setCursos(listaCursos);
        setTopicos(paginaTopicos.content ?? []);
      })
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, []);

  const estadisticas = useMemo(() => {
    const porCurso = new Map();
    for (const t of topicos) {
      if (!t.curso) continue;
      const stats = porCurso.get(t.curso) ?? { misiones: 0, exploradores: new Set() };
      stats.misiones += 1;
      if (t.autor) stats.exploradores.add(t.autor);
      porCurso.set(t.curso, stats);
    }
    return porCurso;
  }, [topicos]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-8">
        <h1 className="title-pixel mb-2 text-base">Reinos tecnológicos</h1>
        <p className="text-sm text-slate-400">
          Cada reino agrupa las misiones de un stack. Elige tu territorio y comienza a explorar.
        </p>
      </header>

      {error && (
        <div className="panel-neon border-red-500/40 p-5 text-sm text-red-400" role="alert">
          No se pudieron cargar los reinos: {error}
        </div>
      )}

      {cargando && !error && (
        <p className="animate-pulse py-10 text-center font-mono text-sm text-slate-500">Desplegando el mapa…</p>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cursos.map((curso) => {
          const stats = estadisticas.get(curso.nombre);
          return (
            <Link
              key={curso.id}
              to={`/?reino=${encodeURIComponent(curso.nombre)}`}
              className="panel-neon panel-neon-hover p-6"
              aria-label={`Reino ${curso.nombre}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-3xl" aria-hidden>
                  {ICONOS_CATEGORIA[curso.categoria] ?? '🏰'}
                </span>
                <span className="rounded-full border border-space-600 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wide text-slate-400">
                  {curso.categoria}
                </span>
              </div>
              <h2 className="mb-4 font-semibold text-slate-100">{curso.nombre}</h2>
              <div className="flex gap-5 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Scroll size={13} className="text-neon-violet" aria-hidden />
                  {stats?.misiones ?? 0} misiones
                </span>
                <span className="flex items-center gap-1.5">
                  <Users size={13} className="text-neon-cyan" aria-hidden />
                  {stats?.exploradores.size ?? 0} exploradores
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {!cargando && !error && cursos.length === 0 && (
        <div className="panel-neon flex items-center gap-3 p-8 text-sm text-slate-400">
          <Castle size={20} className="text-neon-violet" aria-hidden />
          No hay reinos configurados todavía.
        </div>
      )}
    </div>
  );
}
