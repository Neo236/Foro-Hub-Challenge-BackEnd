import { Link, NavLink } from 'react-router-dom';
import { Map, PlusCircle, LogOut, User } from 'lucide-react';
import Sigil from './Sigil';
import { useAuth } from '../context/AuthContext';
import { calcularXp, calcularNivel, progresoNivel } from '../lib/gamificacion';

const enlaceClase = ({ isActive }) =>
  `flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-space-700 text-gold' : 'text-bone-dim hover:text-bone'
  }`;

// Medidor EXP segmentado estilo Famicom: relleno de oro enmascarado con muescas.
export function XpMeter({ valor }) {
  const pct = Math.max(0, Math.min(1, valor)) * 100;
  const muescas = 'repeating-linear-gradient(90deg,#000 0 5px,transparent 5px 7px)';
  return (
    <div
      className="mt-1 h-2.5 border border-bone/40 bg-ink-slot p-[1px]"
      role="progressbar"
      aria-label="Progreso de nivel"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full bg-gold" style={{ width: `${pct}%`, WebkitMask: muescas, mask: muescas }} />
    </div>
  );
}

export default function Navbar() {
  const { usuario, logout } = useAuth();
  const xp = usuario ? calcularXp(usuario) : 0;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-bone/30 bg-ink-abyss">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-gold">
          <Sigil name="sword" size={22} />
          <span className="title-pixel text-sm text-bone">StackQuest</span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Navegación principal">
          <NavLink to="/" className={enlaceClase} end>
            <Sigil name="quest" size={14} /> Feed
          </NavLink>
          <NavLink to="/reinos" className={enlaceClase}>
            <Map size={15} aria-hidden /> Reinos
          </NavLink>
          {usuario && (
            <NavLink to="/nueva-mision" className={enlaceClase}>
              <PlusCircle size={15} aria-hidden /> Nueva misión
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {usuario ? (
            <>
              <Link to="/perfil" className="group flex items-center gap-2" title="Ver perfil">
                <div className="hidden w-28 sm:block">
                  <div className="flex justify-between font-mono text-[11px] text-bone-dim">
                    <span className="text-gold">Nv.{calcularNivel(xp)}</span>
                    <span>{xp} XP</span>
                  </div>
                  <XpMeter valor={progresoNivel(xp)} />
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-sm border border-bone/25 bg-arcane-deep/50 text-bone">
                  <User size={16} aria-hidden />
                </div>
              </Link>
              <button onClick={logout} className="btn-ghost !px-2.5 !py-1.5 text-xs" title="Cerrar sesión">
                <LogOut size={14} aria-hidden />
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-neon !px-4 !py-1.5 text-sm">
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
