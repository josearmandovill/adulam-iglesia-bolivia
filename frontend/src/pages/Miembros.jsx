import { useEffect, useState } from 'react';
import { api } from '../services/api';

const MINISTERIOS = [
  'Congregación General',
  'Alabanza',
  'Jóvenes',
  'Niños (Escuela Dominical)',
  'Intercesión',
  'Ujieres',
  'Damas',
  'Varones',
];

export default function Miembros() {
  const [miembros, setMiembros] = useState([]);
  const [incluirInactivos, setIncluirInactivos] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    nombreCompleto: '',
    ci: '',
    telefono: '',
    email: '',
    direccion: '',
    ministerio: 'Congregación General',
    bautizado: false,
  });

  const cargarMiembros = async () => {
    try {
      const res = await api.get(`/miembros?incluirInactivos=${incluirInactivos}`);
      setMiembros(res.data);
    } catch (err) {
      console.error('Error cargando miembros', err);
    }
  };

  useEffect(() => {
    cargarMiembros();
  }, [incluirInactivos]);

  const abrirNuevo = () => {
    setEditId(null);
    setForm({
      nombreCompleto: '',
      ci: '',
      telefono: '',
      email: '',
      direccion: '',
      ministerio: 'Congregación General',
      bautizado: false,
    });
    setModalAbierto(true);
  };

  const abrirEditar = (m) => {
    setEditId(m.id);
    setForm({
      nombreCompleto: m.nombreCompleto,
      ci: m.ci || '',
      telefono: m.telefono,
      email: m.email || '',
      direccion: m.direccion || '',
      ministerio: m.ministerio || 'Congregación General',
      bautizado: !!m.bautizado,
    });
    setModalAbierto(true);
  };

  const guardarMiembro = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        email: form.email.trim() || undefined,
      };
      if (editId) {
        await api.put(`/miembros/${editId}`, payload);
      } else {
        await api.post('/miembros', payload);
      }
      setModalAbierto(false);
      cargarMiembros();
    } catch (err) {
      const msg = err.response?.data?.message;
      alert(Array.isArray(msg) ? msg.join(', ') : msg || 'Error al guardar miembro');
    }
  };

  // Punto 3: Eliminación Lógica
  const bajaLogica = async (m) => {
    if (!confirm(`¿Dar de baja lógica a ${m.nombreCompleto}? (El registro no se borrará de la BD)`)) {
      return;
    }
    try {
      await api.delete(`/miembros/${m.id}`);
      cargarMiembros();
    } catch {
      alert('Error al realizar eliminación lógica');
    }
  };

  const restaurarMiembro = async (m) => {
    try {
      await api.patch(`/miembros/${m.id}/restaurar`);
      cargarMiembros();
    } catch {
      alert('Error al reactivar miembro');
    }
  };

  const filtrados = miembros.filter(
    (m) =>
      m.nombreCompleto.toLowerCase().includes(busqueda.toLowerCase()) ||
      (m.ministerio || '').toLowerCase().includes(busqueda.toLowerCase()) ||
      (m.telefono || '').includes(busqueda),
  );

  return (
    <div className="max-w-6xl mx-auto py-6 px-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
            Registro de Membresía
          </h1>
          <p className="text-sm text-slate-500">
            CRUD completo de feligreses con <strong>eliminación lógica</strong> y restauración
          </p>
        </div>

        <button onClick={abrirNuevo} className="btn btn-primary rounded-xl">
          + Nuevo Miembro
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <input
          type="text"
          placeholder="Buscar por nombre, ministerio o teléfono..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="input input-bordered input-sm w-full sm:w-80"
        />

        <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={incluirInactivos}
            onChange={(e) => setIncluirInactivos(e.target.checked)}
            className="checkbox checkbox-primary checkbox-sm"
          />
          Mostrar dados de baja (Eliminados lógicamente)
        </label>
      </div>

      {/* Tabla Responsiva */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
        <table className="table table-zebra w-full text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th>Nombre Completo</th>
              <th>CI / Teléfono</th>
              <th>Ministerio</th>
              <th>Bautizado</th>
              <th>Estado</th>
              <th className="text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((m) => (
              <tr key={m.id} className={!m.activo ? 'opacity-60 bg-rose-50/40' : ''}>
                <td>
                  <div className="font-bold text-slate-800">{m.nombreCompleto}</div>
                  <div className="text-xs text-slate-400">{m.direccion || 'Sin dirección'}</div>
                </td>
                <td>
                  <div>{m.telefono}</div>
                  <div className="text-xs text-slate-400">{m.ci || 'S/CI'}</div>
                </td>
                <td>
                  <span className="badge badge-ghost font-medium">{m.ministerio}</span>
                </td>
                <td>
                  {m.bautizado ? (
                    <span className="badge badge-info badge-outline text-xs">Sí</span>
                  ) : (
                    <span className="text-xs text-slate-400">No</span>
                  )}
                </td>
                <td>
                  {m.activo ? (
                    <span className="badge badge-success text-white text-xs">Activo</span>
                  ) : (
                    <span className="badge badge-error text-white text-xs">Baja Lógica</span>
                  )}
                </td>
                <td className="text-right space-x-1">
                  <button
                    onClick={() => abrirEditar(m)}
                    className="btn btn-xs btn-outline btn-info"
                  >
                    Editar
                  </button>
                  {m.activo ? (
                    <button
                      onClick={() => bajaLogica(m)}
                      className="btn btn-xs btn-outline btn-error"
                    >
                      Dar de Baja
                    </button>
                  ) : (
                    <button
                      onClick={() => restaurarMiembro(m)}
                      className="btn btn-xs btn-success text-white"
                    >
                      Restaurar
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {filtrados.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center py-8 text-slate-400">
                  No se encontraron miembros con ese criterio.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Crear / Editar Miembro */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={guardarMiembro}
            className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-extrabold text-slate-800">
              {editId ? 'Editar Datos del Miembro' : 'Registrar Nuevo Miembro'}
            </h3>

            <div>
              <label className="text-xs font-bold text-slate-600 uppercase">Nombre Completo *</label>
              <input
                type="text"
                required
                value={form.nombreCompleto}
                onChange={(e) => setForm({ ...form, nombreCompleto: e.target.value })}
                className="input input-bordered w-full mt-1"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase">Cédula (CI)</label>
                <input
                  type="text"
                  value={form.ci}
                  onChange={(e) => setForm({ ...form, ci: e.target.value })}
                  className="input input-bordered w-full mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase">Teléfono / Cel *</label>
                <input
                  type="text"
                  required
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  className="input input-bordered w-full mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase">Ministerio *</label>
                <select
                  value={form.ministerio}
                  onChange={(e) => setForm({ ...form, ministerio: e.target.value })}
                  className="select select-bordered w-full mt-1"
                >
                  {MINISTERIOS.map((min) => (
                    <option key={min}>{min}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase">Correo (Opcional)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input input-bordered w-full mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 uppercase">Dirección / Zona</label>
              <input
                type="text"
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                className="input input-bordered w-full mt-1"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={form.bautizado}
                onChange={(e) => setForm({ ...form, bautizado: e.target.checked })}
                className="checkbox checkbox-primary"
              />
              <span className="text-sm font-semibold text-slate-700">
                Miembro bautizado en agua
              </span>
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="btn btn-ghost btn-sm"
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Guardar Registro
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
