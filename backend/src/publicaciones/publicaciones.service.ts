 import { Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { Publicacion } from './entities/publicacion.entity';

import { CreatePublicacionDto, UpdatePublicacionDto } from './dto/publicacion.dto';



@Injectable()

export class PublicacionesService {

constructor(

@InjectRepository(Publicacion)

private readonly pubRepo: Repository<Publicacion>,

) {}



async findAll() {
  const lista = await this.pubRepo.find({
    where: { activo: true },
    relations: ['autor'],
    order: { id: 'DESC' },
  });

  return lista.map((p) => ({
    id: p.id,
    titulo: p.titulo,
    categoria: p.categoria,
    contenido: p.contenido,
    imagen: p.imagen,
    fecha_alta: p.fecha_alta,
    autor_id: p.usuario_id,
    autor_nombre: p.autor?.nombre || 'Miembro Adulam',
  }));
}

async create(dto: CreatePublicacionDto, userId: number, imagen: string | null = null) {
  const nueva = this.pubRepo.create({
    titulo: dto.titulo,
    categoria: dto.categoria || 'Anuncio General',
    contenido: dto.contenido,
    imagen,
    usuario_id: userId,
    activo: true,
  });
  await this.pubRepo.save(nueva);
  return { mensaje: 'Publicación creada correctamente', publicacion: nueva };
}

async update(id: number, dto: UpdatePublicacionDto, imagen?: string) {
  const pub = await this.pubRepo.findOne({ where: { id, activo: true } });
  if (!pub) throw new NotFoundException('Publicación no encontrada');
  pub.titulo = dto.titulo;
  if (dto.categoria) pub.categoria = dto.categoria;
  pub.contenido = dto.contenido;
  if (imagen !== undefined) {
    pub.imagen = imagen;
  }
  await this.pubRepo.save(pub);
  return { mensaje: 'Publicación editada correctamente' };
}



async softRemove(id: number) {

const pub = await this.pubRepo.findOne({ where: { id, activo: true } });

if (!pub) throw new NotFoundException('Publicación no encontrada');

pub.activo = false;

await this.pubRepo.save(pub);

return { mensaje: 'Publicación eliminada lógicamente' };

}

} 