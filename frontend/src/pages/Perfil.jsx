import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function Perfil() {
  const [perfil, setPerfil] = useState(null);
  const [usuarios, setUsuarios] = useState([]);

  const cargarDatos = async () => {
    try {
      const resPerfil = await api.get('/usuarios/perfil');
      setPerfil(resPerfil.data);

      if (resPerfil.data?.rol === 'ADMIN') {
        const resUsers = await api.get('/usuarios');
        setUsuarios(resUsers.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const cambiarRol = async (id, nuevoRol) => {
    try {
      await api.patch(`/usuarios/${id}/rol`, { rol: nuevoRol });
      cargarDatos();
    } catch {
      alert('No tienes permisos para cambiar roles');
    }
  };

  if (!perfil) {
    return <div className="text-center py-10 text-slate-400">Cargando perfil...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h1 className="text-2xl font-extrabold text-slate-800 mb-4">Mi Perfil y Seguridad</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-400 block text-xs uppercase font-bold">Nombre</span>
            <span className="font-bold text-slate-800 text-base">{perfil.nombre}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-xs uppercase font-bold">Correo</span>
            <span className="font-semibold text-slate-700">{perfil.email}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-xs uppercase font-bold">Rol / Permisos</span>
            <span className="badge badge-primary font-bold mt-1">{perfil.rol}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-xs uppercase font-bold">
              Nivel de Seguridad de Contraseña
            </span>
            <span className="badge badge-success text-white font-bold mt-1">
              {perfil.nivelSeguridadPassword}
            </span>
          </div>
        </div>
      </div>

      {/* Gestión de permisos para ADMIN (Punto 10) */}
      {perfil.rol === 'ADMIN' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-800 mb-3">
            Administración de Roles y Permisos (Solo Administrador)
          </h2>
          <div className="overflow-x-auto">
            <table className="table w-full text-sm">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Email</th>
                  <th>Seguridad Clave</th>
                  <th>Rol Actual</th>
                  <th>Asignar Rol</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td className="font-bold">{u.nombre}</td>
                    <td>{u.email}</td>
                    <td>{u.nivelSeguridadPassword}</td>
                    <td>
                      <span className="badge badge-outline">{u.rol}</span>
                    </td>
                    <td>
                      <select
                        value={u.rol}
                        onChange={(e) => cambiarRol(u.id, e.target.value)}
                        className="select select-bordered select-xs"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="LIDER">LIDER</option>
                        <option value="MIEMBRO">MIEMBRO</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
