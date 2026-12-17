import { Controller, Get, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { ReportesService } from './reportes.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { RolUsuario } from '../users/entities/user.entity';

@ApiTags('Estadísticas y Reportes PDF')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMIN, RolUsuario.LIDER)
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get('estadisticas')
  @ApiOperation({ summary: 'Obtener métricas para gráficos estadísticos (Punto 8)' })
  getEstadisticas() {
    return this.reportesService.obtenerEstadisticas();
  }

  @Get('miembros-pdf')
  @ApiOperation({ summary: 'Descargar reporte oficial en PDF de miembros de la iglesia (Punto 7)' })
  async descargarPdf(@Res() res: Response) {
    const buffer = await this.reportesService.generarPdfMiembros();
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Reporte_Membresia_Adulam_Bolivia.pdf"',
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }
}
