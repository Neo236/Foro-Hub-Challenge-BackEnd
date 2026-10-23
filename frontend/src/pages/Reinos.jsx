import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Scroll } from 'lucide-react';
import Sigil from '../components/Sigil';
import * as api from '../lib/api';

// Sigilo pixel-art por categoría de reino (reemplaza los emojis de sistema)
const SIGILO_CATEGORIA = {
  Backend: 'gear',
  Frontend: 'brackets',
  DevOps: 'whale',
  Cloud: 'cloud',
  Datos: 'database',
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
        <h1 className="title-pixel mb-2 text-base text-bone">Reinos tecnológicos</h1>
        <p className="text-sm text-bone-dim">
          Cada reino agrupa las misiones de un stack. Elige tu territorio y comienza a explorar.
        </p>
      </header>

      {error && (
        <div className="panel-neon border-ember/50 p-5 text-sm text-ember" role="alert">
          No se pudieron cargar los reinos: {error}
        </div>
      )}

      {cargando && !error && (
        <p className="animate-pulse py-10 text-center font-mono text-sm text-bone-dim">Desplegando el mapa…</p>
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
                <span className="flex h-11 w-11 items-center justify-center border border-bone/25 bg-ink-abyss/50 text-gold" aria-hidden>
                  <Sigil name={SIGILO_CATEGORIA[curso.categoria] ?? 'castle'} size={26} />
                </span>
                <span className="eyebrow-label rounded-sm border border-bone/25 px-2.5 py-0.5 text-[10px] text-bone-dim">
                  {curso.categoria}
                </span>
              </div>
              <h2 className="mb-4 font-semibold text-bone">{curso.nombre}</h2>
              <div className="flex gap-5 text-xs text-bone-dim">
                <span className="flex items-center gap-1.5">
                  <Scroll size={13} className="text-arcane" aria-hidden />
                  {stats?.misiones ?? 0} misiones
                </span>
                <span className="flex items-center gap-1.5">
                  <Users size={13} className="text-arcane" aria-hidden />
                  {stats?.exploradores.size ?? 0} exploradores
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {!cargando && !error && cursos.length === 0 && (
        <div className="panel-neon flex items-center gap-3 p-8 text-sm text-bone-dim">
          <Sigil name="castle" size={22} className="text-gold" />
          No hay reinos configurados todavía.
        </div>
      )}
    </div>
  );
}
