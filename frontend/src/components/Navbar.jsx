import { Link, NavLink } from 'react-router-dom';
import { Swords, Map, PlusCircle, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { calcularXp, calcularNivel, progresoNivel } from '../lib/gamificacion';

const enlaceClase = ({ isActive }) =>
  `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-space-700 text-neon-cyan' : 'text-slate-400 hover:text-slate-200'
  }`;

export default function Navbar() {
  const { usuario, logout } = useAuth();
  const xp = usuario ? calcularXp(usuario) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-space-700/80 bg-space-950/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <Swords className="text-neon-violet" size={22} aria-hidden />
          <span className="title-pixel text-sm">StackQuest</span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Navegación principal">
          <NavLink to="/" className={enlaceClase} end>
            <Swords size={15} aria-hidden /> Feed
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
                <div className="hidden sm:block w-28">
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>Nv. {calcularNivel(xp)}</span>
                    <span>{xp} XP</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-space-700" role="progressbar"
                    aria-label="Progreso de nivel" aria-valuenow={Math.round(progresoNivel(xp) * 100)}
                    aria-valuemin={0} aria-valuemax={100}>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-neon-violet to-neon-cyan transition-all"
                      style={{ width: `${progresoNivel(xp) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neon-violet-strong/30 text-neon-violet group-hover:bg-neon-violet-strong/50 transition-colors">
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
