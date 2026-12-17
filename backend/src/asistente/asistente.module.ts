import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Miembro } from '../miembros/entities/miembro.entity';
import { Publicacion } from '../publicaciones/entities/publicacion.entity';
import { AsistenteService } from './asistente.service';
import { AsistenteController } from './asistente.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Miembro, Publicacion])],
  controllers: [AsistenteController],
  providers: [AsistenteService],
})
export class AsistenteModule {}
