import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
  });
  const [fuerza, setFuerza] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [cargando, setCargando] = useState(false);

  // Punto 9: Validación de contraseña Débil, Intermedia o Fuerte
  const evaluarPassword = (pass) => {
    if (!pass) return '';
    let puntos = 0;
    if (pass.length >= 6) puntos++;
    if (pass.length >= 10) puntos++;
    if (/[A-Z]/.test(pass)) puntos++;
    if (/[0-9]/.test(pass)) puntos++;
    if (/[^A-Za-z0-9]/.test(pass)) puntos++;

    if (puntos <= 1) return 'Débil';
    if (puntos <= 3) return 'Intermedia';
    return 'Fuerte';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === 'password') {
      setFuerza(evaluarPassword(value));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (fuerza === 'Débil') {
      setErrorMsg('La contraseña es Débil. Agrega mayúsculas, números o símbolos.');
      return;
    }

    setCargando(true);
    try {
      const res = await api.post('/auth/register', form);
      alert(`${res.data.mensaje} (Nivel de contraseña: ${res.data.seguridad})`);
      navigate('/login');
    } catch (error) {
      const data = error.response?.data;
      const msg = Array.isArray(data?.message)
        ? data.message.join(', ')
        : data?.message || 'Error al registrar usuario';
      setErrorMsg(msg);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-8">
      <div className="bg-white border border-slate-200 w-full max-w-md shadow-xl rounded-3xl p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-center text-slate-800 mb-1">
          Crear Cuenta
        </h1>
        <p className="text-center text-sm text-slate-500 mb-6">
          Únete a la comunidad de Iglesia Adulam Bolivia
        </p>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-sm mb-4">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Nombre Completo
            </label>
            <input
              type="text"
              name="nombre"
              placeholder="Ej: Samuel Mamani"
              value={form.nombre}
              onChange={handleChange}
              className="input input-bordered w-full bg-slate-50 focus:bg-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Correo Electrónico
            </label>
            <input
              type="email"
              name="email"
              placeholder="correo@ejemplo.com"
              value={form.email}
              onChange={handleChange}
              className="input input-bordered w-full bg-slate-50 focus:bg-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Contraseña
            </label>
            <input
              type="password"
              name="password"
              placeholder="Mínimo 6 caracteres, mayúsculas y números"
              value={form.password}
              onChange={handleChange}
              className="input input-bordered w-full bg-slate-50 focus:bg-white"
              required
            />

            {fuerza && (
              <div className="mt-2">
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-500">Seguridad de contraseña:</span>
                  <span
                    className={
                      fuerza === 'Débil'
                        ? 'text-rose-600'
                        : fuerza === 'Intermedia'
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }
                  >
                    {fuerza}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      fuerza === 'Débil'
                        ? 'w-1/3 bg-rose-500'
                        : fuerza === 'Intermedia'
                        ? 'w-2/3 bg-amber-500'
                        : 'w-full bg-emerald-500'
                    }`}
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="btn btn-primary w-full rounded-xl font-bold text-base"
          >
            {cargando ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 mt-5">
          ¿Ya tienes una cuenta?{' '}
          <Link to="/login" className="text-indigo-600 font-bold hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
