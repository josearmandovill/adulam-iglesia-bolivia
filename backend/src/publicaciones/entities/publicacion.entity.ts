import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('publicaciones')
export class Publicacion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 180 })
  titulo: string;

  @Column({ length: 60, default: 'Anuncio General' })
  categoria: string; // Anuncio General, Devocional, Petición de Oración, Evento / Culto

  @Column({ type: 'text' })
  contenido: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  imagen_url: string | null;

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn()
  fecha_alta: Date;

  @Column()
  usuario_id: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  imagen: string | null;

  @ManyToOne(() => User, (user) => user.publicaciones, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id' })
  autor: User;
}