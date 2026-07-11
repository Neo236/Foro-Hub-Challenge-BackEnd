import { Scroll, MessageSquare, Award, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { calcularXp, calcularNivel, progresoNivel, MEDALLAS, XP_POR_NIVEL } from '../lib/gamificacion';

function Estadistica({ icono: Icono, valor, etiqueta, color }) {
  return (
    <div className="panel-neon flex flex-col items-center gap-1 p-5 text-center">
      <Icono size={20} className={color} aria-hidden />
      <span className="text-2xl font-bold text-slate-100">{valor}</span>
      <span className="text-xs text-slate-500">{etiqueta}</span>
    </div>
  );
}

export default function Perfil() {
  const { usuario } = useAuth();
  if (!usuario) return null;

  const xp = calcularXp(usuario);
  const nivel = calcularNivel(xp);
  const progreso = progresoNivel(xp);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Cabecera del aventurero */}
      <section className="panel-neon mb-6 p-6">
        <div className="flex items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-neon-violet-strong/30 text-2xl font-bold text-neon-violet">
            {usuario.login.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold text-slate-100">{usuario.login}</h1>
            <p className="font-mono text-xs text-slate-500">
              {usuario.rol === 'ROLE_ADMIN' ? '👑 Guardián del reino' : '🛡️ Aventurero'}
            </p>
          </div>
          <div className="text-right">
            <p className="title-pixel text-lg">Nv. {nivel}</p>
            <p className="font-mono text-xs text-slate-500">{xp} XP</p>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-1 flex justify-between font-mono text-[10px] text-slate-500">
            <span>Nivel {nivel}</span>
            <span>
              {xp % XP_POR_NIVEL} / {XP_POR_NIVEL} XP para nivel {nivel + 1}
            </span>
          </div>
          <div
            className="h-3 overflow-hidden rounded-full bg-space-700"
            role="progressbar"
            aria-label="Progreso hacia el siguiente nivel"
            aria-valuenow={Math.round(progreso * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-neon-violet via-neon-cyan to-neon-green transition-all duration-700"
              style={{ width: `${progreso * 100}%` }}
            />
          </div>
        </div>
      </section>

      {/* Estadísticas */}
      <section className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4" aria-label="Estadísticas">
        <Estadistica icono={Scroll} valor={usuario.topicosCreados} etiqueta="Misiones publicadas" color="text-neon-violet" />
        <Estadistica icono={MessageSquare} valor={usuario.respuestasEscritas} etiqueta="Respuestas" color="text-neon-cyan" />
        <Estadistica icono={Star} valor={usuario.solucionesAceptadas} etiqueta="Soluciones aceptadas" color="text-neon-amber" />
        <Estadistica icono={Award} valor={MEDALLAS.filter((m) => m.desbloqueada(usuario)).length} etiqueta="Medallas" color="text-neon-green" />
      </section>

      {/* Inventario de medallas */}
      <section className="panel-neon p-6" aria-label="Inventario de medallas">
        <h2 className="title-pixel mb-5 text-xs">Inventario de medallas</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {MEDALLAS.map((medalla) => {
            const desbloqueada = medalla.desbloqueada(usuario);
            return (
              <li
                key={medalla.id}
                className={`flex items-center gap-3 rounded-lg border p-3 ${
                  desbloqueada
                    ? 'border-neon-amber/40 bg-neon-amber/5'
                    : 'border-space-700 opacity-40 grayscale'
                }`}
              >
                <span className="text-2xl" aria-hidden>{medalla.icono}</span>
                <div>
                  <p className="text-sm font-semibold text-slate-200">{medalla.nombre}</p>
                  <p className="text-xs text-slate-500">{medalla.descripcion}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
