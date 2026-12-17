import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { api } from '../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function Estadisticas() {
  const [datos, setDatos] = useState(null);
  const [descargando, setDescargando] = useState(false);

  useEffect(() => {
    api
      .get('/reportes/estadisticas')
      .then((res) => setDatos(res.data))
      .catch((err) => console.error(err));
  }, []);

  // Punto 7: Descargar Reporte Oficial PDF
  const descargarReportePdf = async () => {
    setDescargando(true);
    try {
      const res = await api.get('/reportes/miembros-pdf', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Reporte_Membresia_Adulam_Bolivia.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      alert('Error al generar el PDF');
    } finally {
      setDescargando(false);
    }
  };

  if (!datos) {
    return <div className="text-center py-12 text-slate-400">Cargando estadísticas...</div>;
  }

  const barData = {
    labels: datos.porMinisterio.map((item) => item.ministerio),
    datasets: [
      {
        label: 'Miembros Activos por Ministerio',
        data: datos.porMinisterio.map((item) => item.cantidad),
        backgroundColor: '#4f46e5',
        borderRadius: 8,
      },
    ],
  };

  const doughnutData = {
    labels: ['Bautizados', 'No Bautizados', 'Dados de Baja'],
    datasets: [
      {
        data: [
          datos.resumen.bautizados,
          datos.resumen.noBautizados,
          datos.resumen.totalMiembrosInactivos,
        ],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
            Estadísticas y Reportes PDF
          </h1>
          <p className="text-sm text-slate-500">
            Indicadores congregacionales en tiempo real y exportación oficial en PDF
          </p>
        </div>

        <button
          onClick={descargarReportePdf}
          disabled={descargando}
          className="btn btn-primary rounded-xl shadow-md"
        >
          {descargando ? 'Generando PDF...' : '📄 Descargar Reporte PDF'}
        </button>
      </div>

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Miembros Activos</p>
          <p className="text-3xl font-extrabold text-indigo-600 mt-1">
            {datos.resumen.totalMiembrosActivos}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Bautizados</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">
            {datos.resumen.bautizados}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Bajas Lógicas</p>
          <p className="text-3xl font-extrabold text-rose-500 mt-1">
            {datos.resumen.totalMiembrosInactivos}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Anuncios Activos</p>
          <p className="text-3xl font-extrabold text-slate-800 mt-1">
            {datos.resumen.totalPublicaciones}
          </p>
        </div>
      </div>

      {/* Gráficos Estadísticos (Punto 8) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">Distribución por Ministerio</h3>
          <Bar data={barData} options={{ responsive: true }} />
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">Estado de Membresía</h3>
          <Doughnut data={doughnutData} options={{ responsive: true }} />
        </div>
      </div>
    </div>
  );
}
