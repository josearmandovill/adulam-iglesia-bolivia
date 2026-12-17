import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function Navbar() {
  const [logueado, setLogueado] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('usuario');
    setLogueado(!!token);
    if (userStr) {
      try {
        setUsuario(JSON.parse(userStr));
      } catch {
        setUsuario(null);
      }
    }
    setMenuAbierto(false);
  }, [location]);

  const cerrarSesion = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Continuar cierre local
    }
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setLogueado(false);
    setUsuario(null);
    navigate('/login');
  };

  const linkClass = (activo) =>
    activo
      ? 'bg-indigo-50 text-indigo-700 font-semibold px-3.5 py-2 rounded-xl transition-all text-sm'
      : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50 font-medium px-3.5 py-2 rounded-xl transition-all text-sm';

  return (
    <header className="sticky top-2 z-50 px-3 sm:px-4">
      <nav className="max-w-6xl mx-auto bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-lg shadow-slate-200/40 rounded-2xl px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Logo Iglesia Adulam Bolivia */}
<Link to="/nosotros" className="flex items-center gap-3 group" title="Conoce más sobre Adulam Bolivia">
  <img
    src="/logo-adulam.jpeg"
    alt="Logo Adulam Bolivia"
    className="w-11 h-11 rounded-full object-cover border-2 border-indigo-600/30 shadow-md group-hover:scale-105 transition-transform"
  />
  <div className="flex flex-col">
    <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-800 leading-none">
      ADULAM <span className="text-indigo-600">BOLIVIA</span>
    </span>
    <span className="text-[10px] font-semibold text-slate-400 tracking-widest uppercase mt-0.5">
      Congregación Cristiana
    </span>
  </div>
</Link>

          {/* Menú Desktop */}
          {logueado && (
            <div className="hidden lg:flex items-center gap-1.5">
              <Link to="/feed" className={linkClass(location.pathname === '/feed')}>
  MIEMBROS
</Link>

{(usuario?.rol === 'ADMIN' || usuario?.rol === 'LIDER') && (
  <>
    <Link to="/miembros" className={linkClass(location.pathname === '/miembros')}>
      COMUNIDAD (CRUD)
    </Link>
    <Link to="/estadisticas" className={linkClass(location.pathname === '/estadisticas')}>
      Estadísticas & PDF
    </Link>
  </>
)}

{usuario?.rol === 'ADMIN' && (
  <Link to="/auditoria" className={linkClass(location.pathname === '/auditoria')}>
    Logs Acceso
  </Link>
)}

<Link to="/asistente" className={linkClass(location.pathname === '/asistente')}>
  Asistente IA
</Link>

            </div>
          )}

          {/* Acciones derecha */}
          <div className="hidden lg:flex items-center gap-3">
            {!logueado ? (
              <>
                <Link
                  to="/login"
                  className="text-slate-700 hover:text-indigo-600 font-semibold px-4 py-2 rounded-xl hover:bg-slate-100 transition-all text-sm"
                >
                  Iniciar sesión
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-xl shadow-md shadow-indigo-600/25 transition-all text-sm"
                >
                  Registrarse
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/perfil"
                  className="flex items-center gap-2 bg-slate-100 hover:bg-indigo-50 px-3 py-1.5 rounded-xl transition-all"
                  title="Mi Perfil y Roles"
                >
                  <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                    {usuario?.nombre?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-800 leading-none">
                      {usuario?.nombre?.split(' ')[0] || 'Usuario'}
                    </p>
                    <p className="text-[10px] font-semibold text-indigo-600">
                      {usuario?.rol || 'MIEMBRO'}
                    </p>
                  </div>
                </Link>
                <button
                  onClick={cerrarSesion}
                  className="bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white font-semibold px-3.5 py-2 rounded-xl text-xs transition-all cursor-pointer"
                >
                  Salir
                </button>
              </>
            )}
          </div>

          {/* Botón Menú Móvil (Punto 14) */}
          <button
            onClick={() => setMenuAbierto(!menuAbierto)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 focus:outline-none"
            aria-label="Abrir menú"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={menuAbierto ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
              />
            </svg>
          </button>
        </div>

        {/* Desplegable Móvil */}
        {menuAbierto && (
          <div className="lg:hidden mt-3 pt-3 border-t border-slate-100 flex flex-col gap-1.5">
            {logueado ? (
              <>
                <Link to="/feed" className={linkClass(location.pathname === '/feed')}>
                  📢 Muro Comunitario
                </Link>
                <Link to="/miembros" className={linkClass(location.pathname === '/miembros')}>
                  👥 Miembros (CRUD Lógica)
                </Link>
                <Link to="/estadisticas" className={linkClass(location.pathname === '/estadisticas')}>
                  📊 Estadísticas & Reporte PDF
                </Link>
                <Link to="/auditoria" className={linkClass(location.pathname === '/auditoria')}>
                  🛡️ Logs de Acceso
                </Link>
                <Link to="/asistente" className={linkClass(location.pathname === '/asistente')}>
                  🤖 Asistente Pastoral IA
                </Link>
                <Link to="/perfil" className={linkClass(location.pathname === '/perfil')}>
                  👤 Mi Perfil ({usuario?.rol})
                </Link>
                <button
                  onClick={cerrarSesion}
                  className="mt-1 w-full text-left bg-rose-50 text-rose-600 font-semibold px-3.5 py-2.5 rounded-xl text-sm"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  to="/login"
                  className="w-full text-center text-slate-700 font-semibold py-2.5 rounded-xl border border-slate-200"
                >
                  Iniciar sesión
                </Link>
                <Link
                  to="/register"
                  className="w-full text-center bg-indigo-600 text-white font-semibold py-2.5 rounded-xl shadow-sm"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
