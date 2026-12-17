import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, RolUsuario } from './entities/user.entity';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async onModuleInit() {
    // Crear usuario administrador por defecto si no existe
    const adminEmail = 'admin@adulam.bo';
    const existe = await this.usersRepo.findOne({ where: { email: adminEmail } });
    if (!existe) {
      const hash = await bcrypt.hash('Adulam2026!', 10);
      const admin = this.usersRepo.create({
        nombre: 'Pastor Administrador',
        email: adminEmail,
        password: hash,
        rol: RolUsuario.ADMIN,
        nivelSeguridadPassword: 'Fuerte',
        activo: true,
      });
      await this.usersRepo.save(admin);
      console.log('✅ Usuario inicial creado: admin@adulam.bo / Adulam2026!');
    }
  }

  findByEmail(email: string) {
    return this.usersRepo.findOne({ where: { email } });
  }

  findById(id: number) {
    return this.usersRepo.findOne({ where: { id } });
  }

  async findAll() {
    const users = await this.usersRepo.find({ order: { id: 'DESC' } });
    return users.map(({ password, codigoRecuperacion, ...rest }) => rest);
  }

  async updateRol(id: number, rol: RolUsuario) {
    await this.usersRepo.update(id, { rol });
    return this.findById(id);
  }
}
