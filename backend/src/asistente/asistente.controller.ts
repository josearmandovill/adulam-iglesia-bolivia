import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AsistenteService } from './asistente.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Agente Inteligente Pastoral (Punto 20)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('asistente')
export class AsistenteController {
  constructor(private readonly asistenteService: AsistenteService) {}

  @Post('preguntar')
  @ApiOperation({ summary: 'Consultar al agente inteligente pastoral con datos en tiempo real de la iglesia' })
  @ApiBody({ schema: { properties: { pregunta: { type: 'string', example: '¿Cuántos miembros activos hay?' } } } })
  preguntar(@Body('pregunta') pregunta: string) {
    return this.asistenteService.responder(pregunta || '');
  }
}
