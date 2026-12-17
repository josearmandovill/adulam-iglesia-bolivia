import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('miembros')
export class Miembro {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  nombreCompleto: string;

  @Column({ length: 20, nullable: true })
  ci: string;

  @Column({ length: 30 })
  telefono: string;

  @Column({ length: 150, nullable: true })
  email: string;

  @Column({ length: 200, nullable: true })
  direccion: string;

  @Column({ length: 80, default: 'Congregación General' })
  ministerio: string; // Alabanza, Jóvenes, Niños, Intercesión, Ujieres, Damas, Varones, Congregación General

  @Column({ default: false })
  bautizado: boolean;

  @Column({ type: 'date', nullable: true })
  fechaNacimiento: string;

  // Eliminación lógica (Punto 3)
  @Column({ default: true })
  activo: boolean;

  @Column({ type: 'timestamp', nullable: true })
  fechaEliminacionLogica: Date | null;

  @CreateDateColumn()
  fechaIngreso: Date;

  @UpdateDateColumn()
  fechaActualizacion: Date;
}
