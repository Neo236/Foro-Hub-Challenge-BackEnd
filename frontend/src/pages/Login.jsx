import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Swords, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, registrarse } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [esLogin, setEsLogin] = useState(true);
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

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-10">
      <div className="panel-neon p-8">
        <div className="mb-6 text-center">
          <Swords className="mx-auto mb-3 text-neon-violet" size={32} aria-hidden />
          <h1 className="title-pixel text-sm leading-relaxed">
            {esLogin ? 'Bienvenido de vuelta' : 'Crea tu aventurero'}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {esLogin
              ? 'Ingresa tus credenciales para continuar la aventura'
              : 'Únete a la comunidad y empieza a ganar XP'}
          </p>
        </div>

        <form onSubmit={manejarEnvio} className="flex flex-col gap-4">
          <div>
            <label htmlFor="nombre" className="mb-1.5 block text-xs font-semibold text-slate-400">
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
            <label htmlFor="clave" className="mb-1.5 block text-xs font-semibold text-slate-400">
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
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-400" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn-neon mt-2" disabled={enviando}>
            {enviando ? 'Un momento…' : esLogin ? 'Iniciar sesión' : 'Registrarme'}
            <ArrowRight size={16} aria-hidden />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          {esLogin ? '¿Aún no tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
          <button
            type="button"
            className="font-semibold text-neon-cyan hover:underline cursor-pointer"
            onClick={() => {
              setEsLogin(!esLogin);
              setError(null);
            }}
          >
            {esLogin ? 'Regístrate' : 'Inicia sesión'}
          </button>
        </p>
      </div>
    </div>
  );
}
