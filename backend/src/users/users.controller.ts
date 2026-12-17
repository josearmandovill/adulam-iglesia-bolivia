import { Controller, Get, Patch, Param, Body, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { RolUsuario } from './entities/user.entity';

@ApiTags('Usuarios y Permisos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('usuarios')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('perfil')
  @ApiOperation({ summary: 'Obtener datos del usuario autenticado' })
  async getPerfil(@Req() req: any) {
    const user = await this.usersService.findById(req.user.id);
    if (!user) return null;
    const { password, codigoRecuperacion, ...rest } = user;
    return rest;
  }

  @Get()
  @Roles(RolUsuario.ADMIN)
  @ApiOperation({ summary: 'Listar usuarios y sus permisos (Solo ADMIN)' })
  findAll() {
    return this.usersService.findAll();
  }

  @Patch(':id/rol')
  @Roles(RolUsuario.ADMIN)
  @ApiOperation({ summary: 'Cambiar rol/permisos de un usuario (Solo ADMIN)' })
  updateRol(@Param('id') id: string, @Body('rol') rol: RolUsuario) {
    return this.usersService.updateRol(+id, rol);
  }
}
