import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function RecuperarPassword() {
  const [paso, setPaso] = useState(1);
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [codigoDemo, setCodigoDemo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const solicitarCodigo = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMensaje(res.data.mensaje);
      if (res.data.codigoDemo) {
        setCodigoDemo(res.data.codigoDemo);
      }
      setPaso(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al solicitar recuperación');
    }
  };

  const cambiarPassword = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/reset-password', {
        email,
        codigo,
        nuevaPassword,
      });
      alert(res.data.mensaje);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al restablecer contraseña');
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-8">
      <div className="bg-white border border-slate-200 w-full max-w-md shadow-xl rounded-3xl p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-slate-800 text-center">
          Recuperar Contraseña
        </h2>
        <p className="text-sm text-slate-500 text-center mt-1 mb-6">
          Restablece el acceso a tu cuenta de Adulam Bolivia
        </p>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-sm mb-4">
            {error}
          </div>
        )}
        {mensaje && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3 rounded-xl text-sm mb-4">
            {mensaje}
            {codigoDemo && (
              <p className="mt-1 font-bold">
                Código generado (Modo Demo): <span className="underline">{codigoDemo}</span>
              </p>
            )}
          </div>
        )}

        {paso === 1 ? (
          <form onSubmit={solicitarCodigo} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Correo Electrónico Registrado
              </label>
              <input
                type="email"
                placeholder="admin@adulam.bo"
                className="input input-bordered w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary w-full rounded-xl">
              Enviar Código de Verificación
            </button>
          </form>
        ) : (
          <form onSubmit={cambiarPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Código de 6 Dígitos
              </label>
              <input
                type="text"
                placeholder="Ej: 482910"
                className="input input-bordered w-full"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Nueva Contraseña Segura
              </label>
              <input
                type="password"
                placeholder="NuevaClave2026!"
                className="input input-bordered w-full"
                value={nuevaPassword}
                onChange={(e) => setNuevaPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary w-full rounded-xl">
              Guardar Nueva Contraseña
            </button>
          </form>
        )}

        <div className="mt-5 text-center">
          <Link to="/login" className="text-sm text-indigo-600 font-semibold hover:underline">
            ← Volver al inicio de sesión
          </Link>
        </div>
      </div>
    </div>
  );
}
