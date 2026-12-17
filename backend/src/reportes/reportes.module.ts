import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Miembro } from '../miembros/entities/miembro.entity';
import { Publicacion } from '../publicaciones/entities/publicacion.entity';
import { AccessLog } from '../logs/entities/access-log.entity';
import { ReportesService } from './reportes.service';
import { ReportesController } from './reportes.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Miembro, Publicacion, AccessLog])],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
