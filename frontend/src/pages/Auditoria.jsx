import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function Auditoria() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    api
      .get('/logs')
      .then((res) => setLogs(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="max-w-6xl mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
          Auditoría y Logs de Acceso
        </h1>
        <p className="text-sm text-slate-500">
          Registro detallado de usuario, dirección IP, evento (Ingreso / Salida), navegador y fecha/hora
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
        <table className="table table-zebra w-full text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th>Usuario</th>
              <th>Evento</th>
              <th>Dirección IP</th>
              <th>Browser / Navegador</th>
              <th>Fecha y Hora</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="font-bold text-slate-800">{log.usuarioNombre}</td>
                <td>
                  <span
                    className={`badge text-white text-xs font-semibold ${
                      log.evento === 'INGRESO'
                        ? 'badge-success'
                        : log.evento === 'SALIDA'
                        ? 'badge-info'
                        : 'badge-error'
                    }`}
                  >
                    {log.evento}
                  </span>
                </td>
                <td className="font-mono text-xs">{log.ip}</td>
                <td>{log.browser}</td>
                <td className="text-xs text-slate-600">
                  {new Date(log.fechaHora).toLocaleString('es-BO')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
