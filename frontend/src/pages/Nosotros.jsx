import { Link } from 'react-router-dom';

export default function Nosotros() {
  const logueado = !!localStorage.getItem('token');

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-8">
      {/* Banner Principal con el Logo */}
      <section className="bg-gradient-to-br from-indigo-900 via-blue-800 to-indigo-700 text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col md:flex-row items-center gap-8">
        <img
          src="/logo-adulam.jpeg"
          alt="Logo Adulam Congregación Cristiana"
          className="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover border-4 border-white/80 shadow-2xl shrink-0"
        />
        <div className="text-center md:text-left space-y-3">
          <span className="inline-block bg-white/15 text-blue-100 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full">
            Iglesia Cristiana Evangélica • Bolivia
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Adulam Congregación Cristiana
          </h1>
          <p className="text-blue-100 text-sm sm:text-base leading-relaxed max-w-2xl">
            Un lugar de refugio, restauración espiritual y comunión fraternal donde cada persona
            encuentra esperanza en Cristo Jesús y crece en el propósito de Dios.
          </p>
          <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-3">
            {logueado ? (
              <Link to="/feed" className="btn btn-sm bg-white text-indigo-800 hover:bg-blue-50 border-none rounded-xl font-bold">
                Ir al Muro Comunitario
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-sm bg-white text-indigo-800 hover:bg-blue-50 border-none rounded-xl font-bold">
                  Iniciar Sesión
                </Link>
                <Link to="/register" className="btn btn-sm btn-outline text-white hover:bg-white/15 rounded-xl">
                  Unirse a la Comunidad
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Quiénes Somos, Misión y Visión */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg">
            ✝
          </div>
          <h2 className="text-lg font-extrabold text-slate-800">Quiénes Somos</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Somos una familia de fe fundamentada en la Palabra de Dios, comprometida con la
            predicación del Evangelio, la adoración genuina y el servicio solidario a nuestra ciudad.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
            📖
          </div>
          <h2 className="text-lg font-extrabold text-slate-800">Nuestra Misión</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Llevar las buenas nuevas de salvación a cada hogar, discipulando y formando creyentes
            firmes en la fe que impacten positivamente sus familias y comunidad.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">
            🏔
          </div>
          <h2 className="text-lg font-extrabold text-slate-800">Nuestra Visión</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Ser una congregación que refleja el amor de Cristo, levantando generaciones de líderes,
            jóvenes y familias restauradas para la gloria de Dios en Bolivia.
          </p>
        </div>
      </section>

      {/* Horarios y Ubicación */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-extrabold text-slate-800">⏰ Horarios de Reunión</h2>
          <ul className="space-y-3 text-sm text-slate-700">
            <li className="flex justify-between items-center border-b border-slate-100 pb-2">
              <span className="font-bold text-slate-800">Culto Dominical General</span>
              <span className="badge badge-primary badge-outline">Domingos • 09:30 AM y 18:30 PM</span>
            </li>
            <li className="flex justify-between items-center border-b border-slate-100 pb-2">
              <span className="font-bold text-slate-800">Oración e Intercesión</span>
              <span className="badge badge-ghost">Miércoles • 19:30 PM</span>
            </li>
            <li className="flex justify-between items-center">
              <span className="font-bold text-slate-800">Reunión de Jóvenes</span>
              <span className="badge badge-ghost">Sábados • 19:00 PM</span>
            </li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-extrabold text-slate-800">📍 Ubicación y Contacto</h2>
          <div className="space-y-2 text-sm text-slate-600">
            <p>
              <strong className="text-slate-800">Dirección:</strong> La Paz, Bolivia *(Edita aquí tu zona, calle y número exacto)*
            </p>
            <p>
              <strong className="text-slate-800">Teléfono / WhatsApp:</strong> +591 70000000
            </p>
            <p>
              <strong className="text-slate-800">Correo:</strong> contacto@adulam.bo
            </p>
          </div>
          <a
            href="https://maps.google.com/?q=La+Paz+Bolivia"
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm btn-outline btn-primary rounded-xl"
          >
            Ver ubicación en Google Maps
          </a>
        </div>
      </section>
    </div>
  );
}
