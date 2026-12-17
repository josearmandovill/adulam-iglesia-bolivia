import { useEffect, useState } from 'react';
import { api, API_URL } from '../services/api';

const SERVER_URL = API_URL.replace('/api', '');
const LIMITE_CARACTERES = 260;

const CATEGORIAS = [
  'Todas',
  'Devocional',
  'Anuncio General',
  'Evento / Culto',
  'Petición de Oración',
];

const ESTILOS_CATEGORIA = {
  Devocional: {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icono: '📖',
    borde: 'border-l-4 border-l-indigo-500',
  },
  'Anuncio General': {
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    icono: '📢',
    borde: 'border-l-4 border-l-sky-500',
  },
  'Evento / Culto': {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icono: '⛪',
    borde: 'border-l-4 border-l-emerald-500',
  },
  'Petición de Oración': {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    icono: '🙏',
    borde: 'border-l-4 border-l-amber-500',
  },
};

export default function Feed() {
  const [publicaciones, setPublicaciones] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('Devocional');
  const [texto, setTexto] = useState('');
  const [imagen, setImagen] = useState(null);
  const [preview, setPreview] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [publicando, setPublicando] = useState(false);

  // Mejoras de lectura y comunidad
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [busqueda, setBusqueda] = useState('');
  const [letraGrande, setLetraGrande] = useState(false);
  const [expandidas, setExpandidas] = useState({});
  const [reacciones, setReacciones] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('adulam_reacciones') || '{}');
    } catch {
      return {};
    }
  });
  const [imagenModal, setImagenModal] = useState(null);

  // Edición
  const [editando, setEditando] = useState(null);
  const [editTitulo, setEditTitulo] = useState('');
  const [editCategoria, setEditCategoria] = useState('Anuncio General');
  const [editContenido, setEditContenido] = useState('');
  const [editImagen, setEditImagen] = useState(null);

  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');
  const primerNombre = usuario?.nombre?.split(' ')[0] || 'Hermano/a';
  const puedePublicar = usuario?.rol === 'ADMIN' || usuario?.rol === 'LIDER';
  const puedeEditarEliminar = usuario?.rol === 'ADMIN' || usuario?.rol === 'LIDER';

  const cargarPublicaciones = async () => {
    try {
      const res = await api.get('/publicaciones');
      setPublicaciones(res.data);
    } catch (error) {
      console.error('Error al cargar publicaciones', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPublicaciones();
  }, []);

  const toggleLeerMas = (id) => {
    setExpandidas((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const toggleReaccion = (pubId, tipo) => {
    setReacciones((prev) => {
      const actual = prev[pubId] || { amen: false, bendicion: false };
      const actualizado = {
        ...prev,
        [pubId]: {
          ...actual,
          [tipo]: !actual[tipo],
        },
      };
      localStorage.setItem('adulam_reacciones', JSON.stringify(actualizado));
      return actualizado;
    });
  };

  const calcularTiempoLectura = (contenido = '') => {
    const palabras = contenido.trim().split(/\s+/).filter(Boolean).length;
    const minutos = Math.max(1, Math.ceil(palabras / 180));
    return `${minutos} min de lectura`;
  };

  const handleSeleccionImagen = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImagen(file);
    setPreview(URL.createObjectURL(file));
  };

  const quitarImagen = () => {
    setImagen(null);
    setPreview(null);
  };

  const publicar = async (e) => {
    e.preventDefault();
    if (!texto.trim()) return;
    setPublicando(true);
    try {
      const formData = new FormData();
      formData.append('titulo', titulo.trim() || 'Comunicado de la Iglesia');
      formData.append('categoria', categoria);
      formData.append('contenido', texto.trim());
      if (imagen) {
        formData.append('imagen', imagen);
      }

      await api.post('/publicaciones', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setTitulo('');
      setTexto('');
      quitarImagen();
      cargarPublicaciones();
    } catch (err) {
      const msg = err.response?.data?.message;
      alert(Array.isArray(msg) ? msg.join(', ') : msg || 'Error al publicar comunicado');
    } finally {
      setPublicando(false);
    }
  };

  const eliminarPublicacion = async (id) => {
    if (!confirm('¿Dar de baja esta publicación?')) return;
    try {
      await api.delete(`/publicaciones/${id}`);
      cargarPublicaciones();
    } catch {
      alert('Error al eliminar');
    }
  };

  const abrirEditor = (pub) => {
    setEditando(pub.id);
    setEditTitulo(pub.titulo);
    setEditCategoria(pub.categoria || 'Anuncio General');
    setEditContenido(pub.contenido);
    setEditImagen(null);
  };

  const guardarEdicion = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('titulo', editTitulo.trim());
      formData.append('categoria', editCategoria);
      formData.append('contenido', editContenido.trim());
      if (editImagen) {
        formData.append('imagen', editImagen);
      }

      await api.put(`/publicaciones/${editando}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setEditando(null);
      cargarPublicaciones();
    } catch {
      alert('Error al actualizar publicación');
    }
  };

  // Filtrado por categoría y búsqueda
  const publicacionesFiltradas = publicaciones.filter((pub) => {
    const coincideCat =
      filtroCategoria === 'Todas' || (pub.categoria || 'Anuncio General') === filtroCategoria;
    const q = busqueda.trim().toLowerCase();
    const coincideTexto =
      !q ||
      (pub.titulo || '').toLowerCase().includes(q) ||
      (pub.contenido || '').toLowerCase().includes(q) ||
      (pub.autor_nombre || '').toLowerCase().includes(q);
    return coincideCat && coincideTexto;
  });

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 space-y-6">
      {/* Cabecera de bienvenida cálida con versículo */}
      <div className="bg-gradient-to-r from-indigo-700 via-blue-700 to-indigo-800 text-white rounded-3xl p-6 sm:p-7 shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-xs uppercase tracking-widest text-blue-200 font-bold mb-1">
            Adulam Bolivia
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            ¡Dios te bendiga, {primerNombre}!
          </h1>
          <blockquote className="mt-3 text-sm sm:text-[15px] text-blue-100 italic border-l-2 border-blue-300/70 pl-3">
            “¡Mirad cuán bueno y cuán delicioso es habitar los hermanos juntos en armonía!”
            <span className="not-italic font-semibold text-white block text-xs mt-0.5">
              — Salmos 133:1
            </span>
          </blockquote>
        </div>
      </div>

      {/* Formulario nueva publicación (Solo ADMIN y LIDER) */}
      {puedePublicar && (
        <form
          onSubmit={publicar}
          className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              ✍️ Compartir devocional o comunicado
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Título del devocional o anuncio"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="sm:col-span-2 input input-bordered input-sm bg-slate-50 focus:bg-white"
            />
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="select select-bordered select-sm bg-slate-50"
            >
              <option>Devocional</option>
              <option>Anuncio General</option>
              <option>Evento / Culto</option>
              <option>Petición de Oración</option>
            </select>
          </div>

          <textarea
            placeholder="Escribe aquí un mensaje edificante, reflexión bíblica o aviso para la iglesia..."
            rows="4"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            className="textarea textarea-bordered w-full bg-slate-50 focus:bg-white leading-relaxed"
            required
          />

          {/* Vista previa de imagen seleccionada */}
          {preview && (
            <div className="relative inline-block">
              <img
                src={preview}
                alt="Vista previa"
                className="max-h-60 rounded-xl border border-slate-200 object-cover"
              />
              <button
                type="button"
                onClick={quitarImagen}
                className="btn btn-xs btn-circle btn-error text-white absolute top-2 right-2 shadow"
                title="Quitar imagen"
              >
                ✕
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="btn btn-sm btn-outline btn-ghost border-slate-300 text-slate-700 rounded-xl cursor-pointer">
              🖼️ Adjuntar Imagen
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleSeleccionImagen}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              disabled={!texto.trim() || publicando}
              className="btn btn-primary btn-sm px-6 rounded-xl"
            >
              {publicando ? 'Publicando...' : 'Publicar en el Muro'}
            </button>
          </div>
        </form>
      )}

      {/* Barra de lectura cómoda, buscador y filtros por tema */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <input
            type="text"
            placeholder="🔍 Buscar devocional, tema o autor..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="input input-bordered input-sm bg-slate-50 focus:bg-white flex-1"
          />

          <button
            type="button"
            onClick={() => setLetraGrande(!letraGrande)}
            className={`btn btn-sm rounded-xl border ${
              letraGrande
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50'
            }`}
            title="Cambiar tamaño de letra para lectura más cómoda"
          >
            {letraGrande ? '👓 Letra Grande: Activada' : '👓 Tamaño de lectura: Normal'}
          </button>
        </div>

        {/* Pestañas de categorías */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {CATEGORIAS.map((cat) => {
            const activo = filtroCategoria === cat;
            const info = ESTILOS_CATEGORIA[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFiltroCategoria(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  activo
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {info ? `${info.icono} ` : '✨ '}
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista de publicaciones */}
      {cargando ? (
        <div className="text-center py-12 text-slate-400">Cargando espacio comunitario...</div>
      ) : publicacionesFiltradas.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <p className="text-slate-600 font-semibold">
            No hay publicaciones en esta sección todavía.
          </p>
          {filtroCategoria !== 'Todas' && (
            <button
              type="button"
              onClick={() => {
                setFiltroCategoria('Todas');
                setBusqueda('');
              }}
              className="btn btn-xs btn-outline btn-primary rounded-full"
            >
              Ver todas las publicaciones
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {publicacionesFiltradas.map((pub) => {
            const contenido = pub.contenido || '';
            const esLargo =
              contenido.length > LIMITE_CARACTERES || contenido.split('\n').length > 4;
            const estaExpandida = !!expandidas[pub.id];
            const catActual = pub.categoria || 'Anuncio General';
            const estilo = ESTILOS_CATEGORIA[catActual] || ESTILOS_CATEGORIA['Anuncio General'];
            const reac = reacciones[pub.id] || { amen: false, bendicion: false };

            let textoMostrado = contenido;
            if (esLargo && !estaExpandida) {
              const recorte = contenido.slice(0, LIMITE_CARACTERES);
              const ultimoEspacio = recorte.lastIndexOf(' ');
              textoMostrado =
                (ultimoEspacio > 150 ? recorte.slice(0, ultimoEspacio) : recorte).trim() + '...';
            }

            return (
              <article
                key={pub.id}
                className={`bg-white border border-slate-200/90 ${estilo.borde} shadow-sm hover:shadow-md transition-all rounded-2xl p-5 sm:p-6`}
              >
                {/* 1. Cabecera: Autor, fecha, tiempo de lectura y categoría */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center font-bold shadow-sm">
                      {pub.autor_nombre?.charAt(0)?.toUpperCase() || 'A'}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{pub.autor_nombre}</p>
                      <p className="text-xs text-slate-400">
                        {new Date(pub.fecha_alta).toLocaleString('es-BO', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        • <span className="text-slate-500">{calcularTiempoLectura(contenido)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full border text-xs font-bold ${estilo.badge}`}
                    >
                      {estilo.icono} {catActual}
                    </span>

                    {puedeEditarEliminar && (
                      <>
                        <button
                          onClick={() => abrirEditor(pub)}
                          className="btn btn-xs btn-ghost text-indigo-600"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => eliminarPublicacion(pub.id)}
                          className="btn btn-xs btn-ghost text-rose-600"
                        >
                          Eliminar
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* 2. Título */}
                <h3 className="font-extrabold text-xl sm:text-2xl text-slate-900 mb-3 leading-snug">
                  {pub.titulo}
                </h3>

                {/* 3. Imagen (después del título, con clic para ampliar) */}
                {pub.imagen && (
                  <div
                    onClick={() => setImagenModal(`${SERVER_URL}${pub.imagen}`)}
                    className="mb-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 cursor-zoom-in group relative"
                    title="Haz clic para ver la imagen completa"
                  >
                    <img
                      src={`${SERVER_URL}${pub.imagen}`}
                      alt={pub.titulo}
                      className="w-full max-h-[420px] object-cover mx-auto group-hover:scale-[1.01] transition-transform duration-300"
                      loading="lazy"
                    />
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-2 right-2 bg-slate-900/75 text-white text-[11px] px-2.5 py-1 rounded-lg">
                      🔍 Ampliar imagen
                    </span>
                  </div>
                )}

                {/* 4. Contenido / Devocional con tipografía cómoda y "Leer más" */}
                <div
                  className={`text-slate-700 whitespace-pre-wrap ${
                    letraGrande
                      ? 'text-base sm:text-lg leading-loose'
                      : 'text-sm sm:text-[15.5px] leading-relaxed'
                  }`}
                >
                  {textoMostrado}
                </div>

                {esLargo && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => toggleLeerMas(pub.id)}
                      className="text-indigo-600 hover:text-indigo-800 font-bold text-xs sm:text-sm inline-flex items-center gap-1 cursor-pointer bg-indigo-50/70 hover:bg-indigo-100/70 px-3 py-1.5 rounded-xl transition-colors"
                    >
                      {estaExpandida ? 'Ver menos ↑' : 'Leer más ↓'}
                    </button>
                  </div>
                )}

                {/* 5. Pie de tarjeta: Reacciones fraternas */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleReaccion(pub.id, 'amen')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        reac.amen
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-indigo-50 hover:text-indigo-700'
                      }`}
                    >
                      🙏 {reac.amen ? '¡Amén!' : 'Amén'}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleReaccion(pub.id, 'bendicion')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        reac.bendicion
                          ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-rose-600'
                      }`}
                    >
                      ❤️ {reac.bendicion ? 'Bendecido' : 'Bendiciones'}
                    </button>
                  </div>

                  {esLargo && !estaExpandida && (
                    <span className="text-[11px] text-slate-400 hidden sm:inline">
                      Toca “Leer más” para ver el mensaje completo
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Visor de Imagen Ampliada */}
      {imagenModal && (
        <div
          onClick={() => setImagenModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 cursor-zoom-out"
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img
              src={imagenModal}
              alt="Vista ampliada"
              className="max-h-[85vh] max-w-full rounded-2xl shadow-2xl object-contain"
            />
            <button
              type="button"
              onClick={() => setImagenModal(null)}
              className="btn btn-sm btn-circle bg-white text-slate-800 border-none absolute -top-3 -right-3 shadow-lg"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Modal Edición */}
      {editando !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={guardarEdicion}
            className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4"
          >
            <h3 className="font-bold text-lg text-slate-800">Editar Publicación</h3>
            <input
              type="text"
              value={editTitulo}
              onChange={(e) => setEditTitulo(e.target.value)}
              className="input input-bordered w-full"
              required
            />
            <select
              value={editCategoria}
              onChange={(e) => setEditCategoria(e.target.value)}
              className="select select-bordered w-full"
            >
              <option>Devocional</option>
              <option>Anuncio General</option>
              <option>Evento / Culto</option>
              <option>Petición de Oración</option>
            </select>
            <textarea
              rows="5"
              value={editContenido}
              onChange={(e) => setEditContenido(e.target.value)}
              className="textarea textarea-bordered w-full"
              required
            />
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                Reemplazar Imagen (Opcional)
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => setEditImagen(e.target.files?.[0] || null)}
                className="file-input file-input-bordered file-input-sm w-full"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditando(null)}
                className="btn btn-ghost btn-sm"
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Guardar Cambios
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
