import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Miembro } from './entities/miembro.entity';
import { CreateMiembroDto, UpdateMiembroDto } from './dto/miembro.dto';

@Injectable()
export class MiembrosService implements OnModuleInit {
  constructor(
    @InjectRepository(Miembro)
    private readonly miembrosRepo: Repository<Miembro>,
  ) {}

  async onModuleInit() {
    const count = await this.miembrosRepo.count();
    if (count === 0) {
      const iniciales: Partial<Miembro>[] = [
        {
          nombreCompleto: 'Carlos Quispe Condori',
          ci: '6781234 LP',
          telefono: '72011223',
          email: 'carlos.quispe@adulam.bo',
          direccion: 'Av. Buenos Aires, La Paz',
          ministerio: 'Alabanza',
          bautizado: true,
          activo: true,
        },
        {
          nombreCompleto: 'Ana Lucia Fernández',
          ci: '9123456 LP',
          telefono: '76543210',
          email: 'ana.fernandez@adulam.bo',
          direccion: 'Miraflores, Calle Díaz Romero',
          ministerio: 'Jóvenes',
          bautizado: true,
          activo: true,
        },
        {
          nombreCompleto: 'Pedro Pablo Torrez',
          ci: '4891230 LP',
          telefono: '68012345',
          email: 'pedro.torrez@adulam.bo',
          direccion: 'Ciudad Satélite, El Alto',
          ministerio: 'Ujieres',
          bautizado: true,
          activo: true,
        },
        {
          nombreCompleto: 'Ruth Noemí Choque',
          ci: '10234567 LP',
          telefono: '71598765',
          email: 'ruth.choque@adulam.bo',
          direccion: 'Villa Fátima, La Paz',
          ministerio: 'Niños (Escuela Dominical)',
          bautizado: false,
          activo: true,
        },
      ];
      await this.miembrosRepo.save(this.miembrosRepo.create(iniciales));
    }
  }

  findAll(incluirInactivos = false) {
    if (incluirInactivos) {
      return this.miembrosRepo.find({ order: { id: 'DESC' } });
    }
    return this.miembrosRepo.find({
      where: { activo: true },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const miembro = await this.miembrosRepo.findOne({ where: { id } });
    if (!miembro) {
      throw new NotFoundException(`Miembro con ID ${id} no encontrado`);
    }
    return miembro;
  }

  create(dto: CreateMiembroDto) {
    const nuevo = this.miembrosRepo.create({
      ...dto,
      activo: true,
    });
    return this.miembrosRepo.save(nuevo);
  }

  async update(id: number, dto: UpdateMiembroDto) {
    const miembro = await this.findOne(id);
    Object.assign(miembro, dto);
    return this.miembrosRepo.save(miembro);
  }

  // Eliminación lógica (Punto 3)
  async softRemove(id: number) {
    const miembro = await this.findOne(id);
    miembro.activo = false;
    miembro.fechaEliminacionLogica = new Date();
    await this.miembrosRepo.save(miembro);
    return {
      mensaje: `Miembro "${miembro.nombreCompleto}" dado de baja lógicamente.`,
      miembro,
    };
  }

  // Restaurar miembro eliminado lógicamente
  async restore(id: number) {
    const miembro = await this.findOne(id);
    miembro.activo = true;
    miembro.fechaEliminacionLogica = null;
    await this.miembrosRepo.save(miembro);
    return {
      mensaje: `Miembro "${miembro.nombreCompleto}" reactivado correctamente.`,
      miembro,
    };
  }
}
