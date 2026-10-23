import { Scroll, MessageSquare, Award, Star } from 'lucide-react';
import Sigil from '../components/Sigil';
import { useAuth } from '../context/AuthContext';
import { calcularXp, calcularNivel, progresoNivel, MEDALLAS, XP_POR_NIVEL } from '../lib/gamificacion';

const MUESCAS = 'repeating-linear-gradient(90deg,#000 0 6px,transparent 6px 8px)';

function Estadistica({ icono: Icono, valor, etiqueta, color }) {
  return (
    <div className="panel-neon flex flex-col items-center gap-1 p-5 text-center">
      <Icono size={20} className={color} aria-hidden />
      <span className="text-2xl font-bold text-bone">{valor}</span>
      <span className="text-xs text-bone-dim">{etiqueta}</span>
    </div>
  );
}

export default function Perfil() {
  const { usuario } = useAuth();
  if (!usuario) return null;

  const xp = calcularXp(usuario);
  const nivel = calcularNivel(xp);
  const progreso = progresoNivel(xp);
  const esAdmin = usuario.rol === 'ROLE_ADMIN';

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Cabecera del aventurero */}
      <section className="panel-neon mb-6 p-6">
        <div className="flex items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-sm border border-bone/25 bg-arcane-deep/40 text-2xl font-bold text-bone">
            {usuario.login.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold text-bone">{usuario.login}</h1>
            <p className="flex items-center gap-1.5 font-mono text-xs text-bone-dim">
              <Sigil name={esAdmin ? 'castle' : 'sword'} size={13} className="text-gold" />
              {esAdmin ? 'Guardián del reino' : 'Aventurero'}
            </p>
          </div>
          <div className="text-right">
            <p className="title-pixel text-lg text-gold">Nv. {nivel}</p>
            <p className="font-mono text-xs text-bone-dim">{xp} XP</p>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-1 flex justify-between font-mono text-[11px] text-bone-dim">
            <span>Nivel {nivel}</span>
            <span>
              {xp % XP_POR_NIVEL} / {XP_POR_NIVEL} XP para nivel {nivel + 1}
            </span>
          </div>
          <div
            className="h-3 border border-bone/40 bg-ink-slot p-[1px]"
            role="progressbar"
            aria-label="Progreso hacia el siguiente nivel"
            aria-valuenow={Math.round(progreso * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-gold transition-all duration-700"
              style={{ width: `${progreso * 100}%`, WebkitMask: MUESCAS, mask: MUESCAS }}
            />
          </div>
        </div>
      </section>

      {/* Estadísticas */}
      <section className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4" aria-label="Estadísticas">
        <Estadistica icono={Scroll} valor={usuario.topicosCreados} etiqueta="Misiones publicadas" color="text-arcane" />
        <Estadistica icono={MessageSquare} valor={usuario.respuestasEscritas} etiqueta="Respuestas" color="text-arcane" />
        <Estadistica icono={Star} valor={usuario.solucionesAceptadas} etiqueta="Soluciones aceptadas" color="text-gold" />
        <Estadistica icono={Award} valor={MEDALLAS.filter((m) => m.desbloqueada(usuario)).length} etiqueta="Medallas" color="text-emerald" />
      </section>

      {/* Inventario de medallas */}
      <section className="panel-neon p-6" aria-label="Inventario de medallas">
        <h2 className="title-pixel mb-5 text-base text-bone">Inventario de medallas</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {MEDALLAS.map((medalla) => {
            const desbloqueada = medalla.desbloqueada(usuario);
            return (
              <li
                key={medalla.id}
                className={`flex items-center gap-3 rounded-sm border p-3 ${
                  desbloqueada ? 'border-gold/45 bg-gold/5' : 'border-bone/15 opacity-45'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center border border-bone/25 bg-ink-abyss/50 ${
                    desbloqueada ? 'text-gold' : 'text-bone-dim'
                  }`}
                  aria-hidden
                >
                  <Sigil name={medalla.sigilo ?? 'trophy'} size={22} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-bone">{medalla.nombre}</p>
                  <p className="text-xs text-bone-dim">{medalla.descripcion}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
