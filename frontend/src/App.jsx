import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Reinos from './pages/Reinos';
import DetalleMision from './pages/DetalleMision';
import NuevaMision from './pages/NuevaMision';
import Perfil from './pages/Perfil';

function RutaProtegida({ children }) {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) {
    return <p className="animate-pulse py-20 text-center font-mono text-sm text-slate-500">Cargando…</p>;
  }
  if (!usuario) {
    return <Navigate to="/login" state={{ desde: location.pathname }} replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/reinos" element={<Reinos />} />
              <Route path="/mision/:id" element={<DetalleMision />} />
              <Route
                path="/nueva-mision"
                element={
                  <RutaProtegida>
                    <NuevaMision />
                  </RutaProtegida>
                }
              />
              <Route
                path="/perfil"
                element={
                  <RutaProtegida>
                    <Perfil />
                  </RutaProtegida>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="border-t border-space-700/60 py-6 text-center font-mono text-[11px] text-slate-600">
            StackQuest · Foro Hub reimaginado · Challenge Back End de Alura + ONE
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
