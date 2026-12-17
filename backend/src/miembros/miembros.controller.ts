import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { MiembrosService } from './miembros.service';
import { CreateMiembroDto, UpdateMiembroDto } from './dto/miembro.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { RolUsuario } from '../users/entities/user.entity';

@ApiTags('Miembros de la Iglesia (CRUD con Eliminación Lógica)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMIN, RolUsuario.LIDER)
@Controller('miembros')
export class MiembrosController {
  constructor(private readonly miembrosService: MiembrosService) {}

  @Get()
  @ApiQuery({ name: 'incluirInactivos', required: false, type: Boolean })
  @ApiOperation({ summary: 'Listar miembros activos (o todos incluyendo dados de baja lógica)' })
  findAll(@Query('incluirInactivos') incluirInactivos?: string) {
    return this.miembrosService.findAll(incluirInactivos === 'true');
  }

  @Post()
  @ApiOperation({ summary: 'Registrar un nuevo miembro en la iglesia' })
  create(@Body() dto: CreateMiembroDto) {
    return this.miembrosService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar datos de un miembro' })
  update(@Param('id') id: string, @Body() dto: UpdateMiembroDto) {
    return this.miembrosService.update(+id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminación lógica de miembro (marca activo = false)' })
  softRemove(@Param('id') id: string) {
    return this.miembrosService.softRemove(+id);
  }

  @Patch(':id/restaurar')
  @ApiOperation({ summary: 'Restaurar un miembro eliminado lógicamente' })
  restore(@Param('id') id: string) {
    return this.miembrosService.restore(+id);
  }
}
