import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as PDFDocument from 'pdfkit';
import { Miembro } from '../miembros/entities/miembro.entity';
import { Publicacion } from '../publicaciones/entities/publicacion.entity';
import { AccessLog } from '../logs/entities/access-log.entity';

@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Miembro)
    private readonly miembrosRepo: Repository<Miembro>,
    @InjectRepository(Publicacion)
    private readonly pubRepo: Repository<Publicacion>,
    @InjectRepository(AccessLog)
    private readonly logsRepo: Repository<AccessLog>,
  ) {}

  async obtenerEstadisticas() {
    const todosMiembros = await this.miembrosRepo.find();
    const activos = todosMiembros.filter((m) => m.activo);
    const inactivos = todosMiembros.filter((m) => !m.activo);
    const bautizados = activos.filter((m) => m.bautizado).length;

    const porMinisterioMap: Record<string, number> = {};
    for (const m of activos) {
      const min = m.ministerio || 'Congregación General';
      porMinisterioMap[min] = (porMinisterioMap[min] || 0) + 1;
    }

    const totalPublicaciones = await this.pubRepo.count({ where: { activo: true } });
    const totalAccesos = await this.logsRepo.count();

    return {
      resumen: {
        totalMiembrosActivos: activos.length,
        totalMiembrosInactivos: inactivos.length,
        bautizados,
        noBautizados: activos.length - bautizados,
        totalPublicaciones,
        totalAccesos,
      },
      porMinisterio: Object.entries(porMinisterioMap).map(([ministerio, cantidad]) => ({
        ministerio,
        cantidad,
      })),
    };
  }

  async generarPdfMiembros(): Promise<Buffer> {
    const miembros = await this.miembrosRepo.find({ order: { id: 'ASC' } });
    const stats = await this.obtenerEstadisticas();

    return new Promise((resolve) => {
      const doc = new PDFDocument({ margin: 45, size: 'LETTER' });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Encabezado Institucional
      doc
        .rect(0, 0, doc.page.width, 90)
        .fill('#312e81');

      doc
        .fillColor('#ffffff')
        .fontSize(20)
        .font('Helvetica-Bold')
        .text('IGLESIA ADULAM BOLIVIA', 45, 25);

      doc
        .fontSize(11)
        .font('Helvetica')
        .text('Reporte Oficial de Membresía y Estadísticas Congregacionales', 45, 52);

      doc
        .fontSize(9)
        .text(`Emitido: ${new Date().toLocaleString('es-BO')}`, 420, 35);

      doc.moveDown(3);
      doc.fillColor('#1e293b');

      // Resumen numérico
      doc
        .fontSize(13)
        .font('Helvetica-Bold')
        .text('1. Resumen General de la Congregación', 45, 110);

      doc
        .fontSize(10)
        .font('Helvetica')
        .text(
          `• Miembros Activos: ${stats.resumen.totalMiembrosActivos}   |   • Dados de Baja (Inactivos): ${stats.resumen.totalMiembrosInactivos}   |   • Bautizados: ${stats.resumen.bautizados}`,
          45,
          132,
        );

      // Tabla de Miembros
      doc
        .fontSize(13)
        .font('Helvetica-Bold')
        .text('2. Nómina de Miembros Registrados', 45, 165);

      let y = 190;
      // Cabecera tabla
      doc.rect(45, y, 520, 22).fill('#e0e7ff');
      doc.fillColor('#1e1b4b').fontSize(9).font('Helvetica-Bold');
      doc.text('ID', 52, y + 6);
      doc.text('Nombre Completo', 80, y + 6);
      doc.text('Teléfono', 245, y + 6);
      doc.text('Ministerio', 325, y + 6);
      doc.text('Bautizado', 445, y + 6);
      doc.text('Estado', 505, y + 6);

      y += 26;
      doc.font('Helvetica').fontSize(9);

      for (const m of miembros) {
        if (y > 700) {
          doc.addPage();
          y = 50;
        }
        doc.fillColor('#334155');
        doc.text(String(m.id), 52, y);
        doc.text(m.nombreCompleto.slice(0, 28), 80, y);
        doc.text(m.telefono || '-', 245, y);
        doc.text((m.ministerio || '').slice(0, 20), 325, y);
        doc.text(m.bautizado ? 'Sí' : 'No', 455, y);

        doc
          .fillColor(m.activo ? '#15803d' : '#b91c1c')
          .text(m.activo ? 'Activo' : 'Inactivo', 505, y);

        doc
          .moveTo(45, y + 14)
          .lineTo(565, y + 14)
          .strokeColor('#e2e8f0')
          .lineWidth(0.5)
          .stroke();

        y += 20;
      }

      doc
        .fontSize(8)
        .fillColor('#64748b')
        .text(
          'Documento generado automáticamente por el Sistema de Gestión Adulam Bolivia.',
          45,
          730,
          { align: 'center' },
        );

      doc.end();
    });
  }
}
