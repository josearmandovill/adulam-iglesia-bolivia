import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Miembro } from '../miembros/entities/miembro.entity';
import { Publicacion } from '../publicaciones/entities/publicacion.entity';

@Injectable()
export class AsistenteService {
  constructor(
    @InjectRepository(Miembro)
    private readonly miembrosRepo: Repository<Miembro>,
    @InjectRepository(Publicacion)
    private readonly pubRepo: Repository<Publicacion>,
  ) {}

  async responder(preguntaRaw: string) {
    const pregunta = preguntaRaw.toLowerCase().trim();

    const activos = await this.miembrosRepo.count({ where: { activo: true } });
    const bautizados = await this.miembrosRepo.count({ where: { activo: true, bautizado: true } });
    const pubs = await this.pubRepo.count({ where: { activo: true } });

    if (
      pregunta.includes('cuantos') ||
      pregunta.includes('cuántos') ||
      pregunta.includes('miembro') ||
      pregunta.includes('estadistica') ||
      pregunta.includes('estadística') ||
      pregunta.includes('bautizado')
    ) {
      return {
        respuesta: `📊 Según los datos en tiempo real de Adulam Bolivia, actualmente tenemos **${activos} miembros activos** registrados en la congregación, de los cuales **${bautizados}** ya están bautizados. Además, hay **${pubs} publicaciones activas** en el muro comunitario.`,
        sugerencias: ['¿Cuáles son los horarios de culto?', 'Dame un versículo de ánimo', '¿Cómo descargo el reporte PDF?'],
      };
    }

    if (
      pregunta.includes('horario') ||
      pregunta.includes('culto') ||
      pregunta.includes('reunion') ||
      pregunta.includes('reunión') ||
      pregunta.includes('domingo')
    ) {
      return {
        respuesta: `⛪ **Horarios de Reunión - Iglesia Adulam Bolivia:**
• **Culto Dominical General:** Domingos 09:30 AM y 18:30 PM
• **Reunión de Oración e Intercesión:** Miércoles 19:30 PM
• **Reunión de Jóvenes:** Sábados 19:00 PM`,
        sugerencias: ['¿Cuántos miembros activos hay?', 'Dame un versículo bíblico', '¿Qué ministerios existen?'],
      };
    }

    if (
      pregunta.includes('versiculo') ||
      pregunta.includes('versículo') ||
      pregunta.includes('biblia') ||
      pregunta.includes('animo') ||
      pregunta.includes('ánimo') ||
      pregunta.includes('palabra')
    ) {
      const versiculos = [
        '📖 *"Esfuérzate y sé valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas."* — **Josué 1:9**',
        '📖 *"Todo lo puedo en Cristo que me fortalece."* — **Filipenses 4:13**',
        '📖 *"Jehová es mi pastor; nada me faltará."* — **Salmos 23:1**',
        '📖 *"Y sabemos que a los que aman a Dios, todas las cosas les ayudan a bien."* — **Romanos 8:28**',
      ];
      const elegido = versiculos[Math.floor(Math.random() * versiculos.length)];
      return {
        respuesta: elegido,
        sugerencias: ['Otro versículo', 'Horarios de culto', 'Estadísticas de la iglesia'],
      };
    }

    if (pregunta.includes('pdf') || pregunta.includes('reporte')) {
      return {
        respuesta:
          '📄 Puedes generar y descargar el **Reporte Oficial de Membresía en PDF** desde la pestaña **"Estadísticas & PDF"** en el menú superior, haciendo clic en el botón **"Descargar Reporte PDF"**.',
        sugerencias: ['¿Cuántos miembros activos hay?', '¿Cómo funciona la eliminación lógica?'],
      };
    }

    return {
      respuesta: `👋 ¡Dios te bendiga! Soy el **Asistente Pastoral Inteligente de Adulam Bolivia**. Actualmente gestionamos **${activos} miembros activos**. Puedes preguntarme sobre estadísticas de membresía, horarios de cultos, versículos bíblicos o cómo usar los reportes PDF.`,
      sugerencias: [
        '¿Cuántos miembros activos hay?',
        'Horarios de culto',
        'Dame un versículo de ánimo',
        '¿Cómo descargo el reporte PDF?',
      ],
    };
  }
}