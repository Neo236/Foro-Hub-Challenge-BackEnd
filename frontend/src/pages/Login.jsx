import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Sigil from '../components/Sigil';
import { useAuth } from '../context/AuthContext';

// La ruta es la fuente de verdad del modo: /registro = alta, /login = ingreso.
export default function Login() {
  const { login, registrarse } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const esLogin = location.pathname !== '/registro';
  const [nombre, setNombre] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const destino = location.state?.desde ?? '/';

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      if (esLogin) {
        await login(nombre, clave);
      } else {
        await registrarse(nombre, clave);
      }
      navigate(destino, { replace: true });
    } catch (err) {
      setError(
        err.status === 401 || err.status === 403
          ? 'Credenciales incorrectas. Revisa tu usuario y contraseña.'
          : err.message,
      );
    } finally {
      setEnviando(false);
    }
  };

  const alternar = () => {
    setError(null);
    navigate(esLogin ? '/registro' : '/login', { replace: true, state: location.state });
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-10">
      <div className="panel-neon p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center border border-bone/25 bg-ink-abyss/50 text-gold">
            <Sigil name="sword" size={28} />
          </span>
          <h1 className="title-pixel text-base leading-relaxed text-bone">
            {esLogin ? 'Bienvenido de vuelta' : 'Crea tu aventurero'}
          </h1>
          <p className="mt-2 text-sm text-bone-dim">
            {esLogin
              ? 'Ingresa tus credenciales para continuar la aventura'
              : 'Únete a la comunidad y empieza a ganar XP'}
          </p>
        </div>

        <form onSubmit={manejarEnvio} className="flex flex-col gap-4">
          <div>
            <label htmlFor="nombre" className="eyebrow-label mb-1.5 block text-[11px] text-bone-dim">
              Usuario / Email
            </label>
            <input
              id="nombre"
              type="text"
              className="input-quest"
              placeholder="aventurero@stackquest.dev"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div>
            <label htmlFor="clave" className="eyebrow-label mb-1.5 block text-[11px] text-bone-dim">
              Contraseña
            </label>
            <input
              id="clave"
              type="password"
              className="input-quest"
              placeholder="••••••••"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              autoComplete={esLogin ? 'current-password' : 'new-password'}
              minLength={6}
              required
            />
          </div>

          {error && (
            <p className="rounded-sm border border-ember/50 bg-ember/10 px-3 py-2 text-xs text-ember" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn-neon mt-2" disabled={enviando}>
            {enviando ? 'Un momento…' : esLogin ? 'Iniciar sesión' : 'Registrarme'}
            <ArrowRight size={16} aria-hidden />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-bone-dim">
          {esLogin ? '¿Aún no tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
          <button type="button" className="font-semibold text-arcane hover:underline cursor-pointer" onClick={alternar}>
            {esLogin ? 'Regístrate' : 'Inicia sesión'}
          </button>
        </p>
      </div>
    </div>
  );
}
