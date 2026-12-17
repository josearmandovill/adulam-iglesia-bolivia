import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Publicacion } from '../../publicaciones/entities/publicacion.entity';
import { AccessLog } from '../../logs/entities/access-log.entity';

export enum RolUsuario {
  ADMIN = 'ADMIN',
  LIDER = 'LIDER',
  MIEMBRO = 'MIEMBRO',
}

@Entity('usuarios')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  nombre: string;

  @Column({ unique: true, length: 150 })
  email: string;

  @Column()
  password: string;

  @Column({
    type: 'enum',
    enum: RolUsuario,
    default: RolUsuario.MIEMBRO,
  })
  rol: RolUsuario;

  @Column({ default: 'Débil', length: 30 })
  nivelSeguridadPassword: string;

  @Column({ default: 0 })
  intentosFallidos: number;

  @Column({ type: 'timestamp', nullable: true })
  bloqueadoHasta: Date | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  codigoRecuperacion: string | null;

  @Column({ type: 'timestamp', nullable: true })
  expiracionCodigo: Date | null;

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn()
  fechaRegistro: Date;

  @OneToMany(() => Publicacion, (pub) => pub.autor)
  publicaciones: Publicacion[];

  @OneToMany(() => AccessLog, (log) => log.usuario)
  logs: AccessLog[];
}
