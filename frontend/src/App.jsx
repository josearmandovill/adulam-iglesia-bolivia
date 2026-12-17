import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import RecuperarPassword from './pages/RecuperarPassword';
import Feed from './pages/Feed';
import Miembros from './pages/Miembros';
import Estadisticas from './pages/Estadisticas';
import Auditoria from './pages/Auditoria';
import Asistente from './pages/Asistente';
import Perfil from './pages/Perfil';
import Nosotros from './pages/Nosotros';

function RutaProtegida({ children, rolesPermitidos }) {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && rolesPermitidos.length > 0) {
    let rolActual = 'MIEMBRO';
    try {
      const u = JSON.parse(localStorage.getItem('usuario') || '{}');
      rolActual = u.rol || 'MIEMBRO';
    } catch {
      rolActual = 'MIEMBRO';
    }
    if (!rolesPermitidos.includes(rolActual)) {
      return <Navigate to="/feed" replace />;
    }
  }

  return children;
}


export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/recuperar-password" element={<RecuperarPassword />} />
          <Route path="/nosotros" element={<Nosotros />} />

          <Route
            path="/feed"
            element={
              <RutaProtegida>
                <Feed />
              </RutaProtegida>
            }
          />
          <Route
            path="/miembros"
            element={
              <RutaProtegida>
                <Miembros />
              </RutaProtegida>
            }
          />
          <Route
            path="/estadisticas"
            element={
              <RutaProtegida>
                <Estadisticas />
              </RutaProtegida>
            }
          />
          <Route
            path="/auditoria"
            element={
              <RutaProtegida>
                <Auditoria />
              </RutaProtegida>
            }
          />
          <Route
            path="/asistente"
            element={
              <RutaProtegida>
                <Asistente />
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
        </Routes>
      </div>
    </BrowserRouter>
  );
}
