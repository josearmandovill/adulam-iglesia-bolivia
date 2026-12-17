import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaSvg, setCaptchaSvg] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [bloqueoSegundos, setBloqueoSegundos] = useState(0);
  const [cargando, setCargando] = useState(false);

  const navigate = useNavigate();

  const cargarCaptcha = async () => {
    try {
      const res = await api.get('/auth/captcha');
      setCaptchaSvg(res.data.svg);
      setCaptchaToken(res.data.captchaToken);
    } catch (err) {
      console.error('Error cargando CAPTCHA', err);
    }
  };

  useEffect(() => {
    cargarCaptcha();
  }, []);

  useEffect(() => {
    if (bloqueoSegundos <= 0) return;
    const timer = setInterval(() => {
      setBloqueoSegundos((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [bloqueoSegundos]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMensaje('');
    setCargando(true);

    try {
      const res = await api.post('/auth/login', {
        email,
        password,
        captcha,
        captchaToken,
      });
      localStorage.setItem('token', res.data.token.trim());
      localStorage.setItem('usuario', JSON.stringify(res.data.usuario));
      navigate('/feed');
    } catch (error) {
      const data = error.response?.data;
      const msg = Array.isArray(data?.message)
        ? data.message.join(', ')
        : data?.mensaje || data?.message || 'Error al iniciar sesión';

      setMensaje(msg);
      if (data?.bloqueado && data?.segundosRestantes) {
        setBloqueoSegundos(data.segundosRestantes);
      }
      setCaptcha('');
      cargarCaptcha();
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-8">
      <div className="bg-white border border-slate-200/90 w-full max-w-md shadow-xl shadow-slate-200/50 rounded-3xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <img
            src="/logo-adulam.jpeg"
            alt="Logo Adulam Bolivia"
            className="w-16 h-16 rounded-full object-cover mx-auto mb-3 shadow-md border-2 border-indigo-600/20"
          />
          <h2 className="text-2xl font-extrabold text-slate-800">Adulam Bolivia</h2>
          <p className="text-sm text-slate-500 mt-1">
            Inicia Sesión en Adulam
          </p>
        </div>

        {mensaje && (
          <div
            className={`p-3.5 rounded-xl text-sm font-medium mb-4 ${
              bloqueoSegundos > 0
                ? 'bg-amber-50 border border-amber-300 text-amber-800'
                : 'bg-rose-50 border border-rose-200 text-rose-700'
            }`}
          >
            {mensaje}
            {bloqueoSegundos > 0 && (
              <p className="font-bold mt-1">Tiempo restante de bloqueo: {bloqueoSegundos}s</p>
            )}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Correo Electrónico
            </label>
            <input
              type="email"
              placeholder="admin@adulam.bo"
              className="input input-bordered w-full bg-slate-50 focus:bg-white"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Contraseña
              </label>
              <Link
                to="/recuperar-password"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <input
              type="password"
              placeholder="••••••••"
              className="input input-bordered w-full bg-slate-50 focus:bg-white"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* CAPTCHA SVG (Punto 10) */}
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div
                className="rounded-lg border border-slate-300 bg-white h-12 flex items-center overflow-hidden"
                dangerouslySetInnerHTML={{ __html: captchaSvg }}
              />
              <button
                type="button"
                onClick={cargarCaptcha}
                className="btn btn-sm btn-ghost text-indigo-600 font-semibold"
              >
                ↻ Cambiar
              </button>
            </div>
            <input
              type="text"
              placeholder="Escribe los 5 caracteres de la imagen"
              className="input input-bordered input-sm w-full bg-white"
              value={captcha}
              onChange={(e) => setCaptcha(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={cargando || bloqueoSegundos > 0}
            className="btn btn-primary w-full rounded-xl text-base font-bold"
          >
            {cargando ? 'Verificando...' : 'Ingresar al Sistema'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-100 text-center space-y-2">
          <p className="text-sm text-slate-600">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-indigo-600 font-bold hover:underline">
              Regístrate aquí
            </Link>
          </p>
          <p className="text-xs text-slate-400">
            Acceso demo inicial: <strong>admin@adulam.bo</strong> / <strong>Adulam2026!</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
