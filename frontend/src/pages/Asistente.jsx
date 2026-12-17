import { useState } from 'react';
import { api } from '../services/api';

export default function Asistente() {
  const [mensajes, setMensajes] = useState([
    {
      rol: 'bot',
      texto:
        '¡Dios te bendiga! Soy el Asistente Inteligente de Adulam Bolivia. Puedo informarte sobre estadísticas reales de miembros, horarios de cultos, versículos bíblicos o reportes PDF.',
      sugerencias: [
        '¿Cuántos miembros activos hay?',
        'Horarios de culto',
        'Dame un versículo de ánimo',
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviarPregunta = async (textoPregunta) => {
    const q = (textoPregunta || input).trim();
    if (!q) return;

    setMensajes((prev) => [...prev, { rol: 'user', texto: q }]);
    setInput('');
    setEnviando(true);

    try {
      const res = await api.post('/asistente/preguntar', { pregunta: q });
      setMensajes((prev) => [
        ...prev,
        {
          rol: 'bot',
          texto: res.data.respuesta,
          sugerencias: res.data.sugerencias || [],
        },
      ]);
    } catch {
      setMensajes((prev) => [
        ...prev,
        { rol: 'bot', texto: 'Hubo un problema al consultar el asistente.' },
      ]);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-6 px-4">
      <div className="mb-4">
        <h1 className="text-2xl font-extrabold text-slate-800">
          Asistente Inteligente Pastoral
        </h1>
        <p className="text-sm text-slate-500">
          Consulta métricas de la congregación, horarios y apoyo bíblico en tiempo real
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col h-[500px]">
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {mensajes.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.rol === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                  m.rol === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-800'
                }`}
              >
                {m.texto}
              </div>

              {m.sugerencias && m.sugerencias.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {m.sugerencias.map((sug, i) => (
                    <button
                      key={i}
                      onClick={() => enviarPregunta(sug)}
                      className="btn btn-xs btn-outline btn-primary rounded-full"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            enviarPregunta();
          }}
          className="p-3 border-t border-slate-200 flex gap-2"
        >
          <input
            type="text"
            placeholder="Escribe tu consulta aquí..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="input input-bordered flex-1"
          />
          <button type="submit" disabled={enviando} className="btn btn-primary">
            Enviar
          </button>
        </form>
      </div>
    </div>
  );
}
