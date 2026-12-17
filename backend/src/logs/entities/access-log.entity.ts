import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum EventoAcceso {
  INGRESO = 'INGRESO',
  SALIDA = 'SALIDA',
  INTENTO_FALLIDO = 'INTENTO_FALLIDO',
}

@Entity('logs_acceso')
export class AccessLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  usuarioId: number | null;

  @Column({ length: 150 })
  usuarioNombre: string;

  @Column({ length: 60 })
  ip: string;

  @Column({
    type: 'enum',
    enum: EventoAcceso,
  })
  evento: EventoAcceso;

  @Column({ length: 255 })
  browser: string;

  @CreateDateColumn()
  fechaHora: Date;

  @ManyToOne(() => User, (user) => user.logs, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'usuarioId' })
  usuario: User;
}
