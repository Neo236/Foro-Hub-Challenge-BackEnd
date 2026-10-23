import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Reinos from './pages/Reinos';
import DetalleMision from './pages/DetalleMision';
import NuevaMision from './pages/NuevaMision';
import Perfil from './pages/Perfil';
import PaginaPerdida from './pages/PaginaPerdida';

function RutaProtegida({ children }) {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) {
    return <p className="animate-pulse py-20 text-center font-mono text-sm text-bone-dim">Cargando…</p>;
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
              <Route path="/registro" element={<Login />} />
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
              <Route path="*" element={<PaginaPerdida />} />
            </Routes>
          </main>
          <footer className="border-t-2 border-bone/25 py-6 text-center text-[12px] text-bone-dim">
            StackQuest · Foro Hub reimaginado · Challenge Back End de Alura + ONE
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
