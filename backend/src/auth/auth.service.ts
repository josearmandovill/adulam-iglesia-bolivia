import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, RolUsuario } from '../users/entities/user.entity';
import {
  RegisterDto,
  LoginDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { LogsService } from '../logs/logs.service';
import { EventoAcceso } from '../logs/entities/access-log.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly logsService: LogsService,
  ) {}

  // Punto 9: Validar fortaleza de contraseña (Débil, Intermedia, Fuerte)
  evaluarPassword(pass: string): 'Débil' | 'Intermedia' | 'Fuerte' {
    let puntos = 0;
    if (pass.length >= 6) puntos++;
    if (pass.length >= 10) puntos++;
    if (/[A-Z]/.test(pass)) puntos++;
    if (/[0-9]/.test(pass)) puntos++;
    if (/[^A-Za-z0-9]/.test(pass)) puntos++;

    if (puntos <= 1) return 'Débil';
    if (puntos <= 3) return 'Intermedia';
    return 'Fuerte';
  }

  async register(dto: RegisterDto) {
    const existente = await this.usersRepo.findOne({ where: { email: dto.email } });
    if (existente) {
      throw new BadRequestException('El correo electrónico ya está registrado');
    }

    const seguridad = this.evaluarPassword(dto.password);
    if (seguridad === 'Débil') {
      throw new BadRequestException(
        'La contraseña es muy Débil. Debe tener al menos 6 caracteres e incluir mayúsculas o números.',
      );
    }

    const hash = await bcrypt.hash(dto.password, 10);
    const totalUsuarios = await this.usersRepo.count();

    const nuevoUsuario = this.usersRepo.create({
      nombre: dto.nombre,
      email: dto.email,
      password: hash,
      rol: totalUsuarios === 0 ? RolUsuario.ADMIN : RolUsuario.MIEMBRO,
      nivelSeguridadPassword: seguridad,
      activo: true,
    });

    await this.usersRepo.save(nuevoUsuario);

    return {
      mensaje: 'Usuario registrado exitosamente en Adulam Bolivia',
      seguridad,
      rolAsignado: nuevoUsuario.rol,
    };
  }

  async login(
    dto: LoginDto,
    sessionCaptcha: string | undefined,
    ip: string,
    userAgent: string,
  ) {
    // Validar CAPTCHA (Punto 10)
    if (!sessionCaptcha || dto.captcha.toLowerCase() !== sessionCaptcha.toLowerCase()) {
      throw new UnauthorizedException('El código CAPTCHA es incorrecto o ha expirado');
    }

    const usuario = await this.usersRepo.findOne({ where: { email: dto.email } });
    if (!usuario) {
      await this.logsService.registrarEvento({
        usuarioNombre: dto.email,
        ip,
        evento: EventoAcceso.INTENTO_FALLIDO,
        userAgent,
      });
      throw new NotFoundException('No existe una cuenta registrada con ese correo');
    }

    // Punto 11: Verificar si el usuario está bloqueado por 3 intentos fallidos
    const ahora = new Date();
    if (usuario.bloqueadoHasta && usuario.bloqueadoHasta > ahora) {
      const segundosRestantes = Math.ceil(
        (usuario.bloqueadoHasta.getTime() - ahora.getTime()) / 1000,
      );
      throw new HttpException(
        {
          mensaje: `Cuenta bloqueada temporalmente por 3 intentos fallidos. Intenta nuevamente en ${segundosRestantes} segundos.`,
          bloqueado: true,
          segundosRestantes,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // Si ya pasó el tiempo de bloqueo, reiniciar contador
    if (usuario.bloqueadoHasta && usuario.bloqueadoHasta <= ahora) {
      usuario.intentosFallidos = 0;
      usuario.bloqueadoHasta = null;
    }

    const passwordValido = await bcrypt.compare(dto.password, usuario.password);
    if (!passwordValido) {
      usuario.intentosFallidos += 1;

      await this.logsService.registrarEvento({
        usuarioId: usuario.id,
        usuarioNombre: usuario.nombre,
        ip,
        evento: EventoAcceso.INTENTO_FALLIDO,
        userAgent,
      });

      if (usuario.intentosFallidos >= 3) {
        // Bloquear por 2 minutos (120 segundos)
        usuario.bloqueadoHasta = new Date(Date.now() + 2 * 60 * 1000);
        await this.usersRepo.save(usuario);
        throw new HttpException(
          {
            mensaje:
              'Has superado el límite de 3 intentos fallidos. Tu cuenta ha sido bloqueada por 2 minutos.',
            bloqueado: true,
            segundosRestantes: 120,
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      await this.usersRepo.save(usuario);
      const restantes = 3 - usuario.intentosFallidos;
      throw new UnauthorizedException(
        `Contraseña incorrecta. Te quedan ${restantes} intento(s) antes del bloqueo temporal.`,
      );
    }

    // Login exitoso: resetear intentos fallidos
    usuario.intentosFallidos = 0;
    usuario.bloqueadoHasta = null;
    await this.usersRepo.save(usuario);

    // Punto 13: Registrar evento INGRESO en log de acceso
    await this.logsService.registrarEvento({
      usuarioId: usuario.id,
      usuarioNombre: usuario.nombre,
      ip,
      evento: EventoAcceso.INGRESO,
      userAgent,
    });

    const payload = {
      sub: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      rol: usuario.rol,
    };

    const token = this.jwtService.sign(payload);

    return {
      mensaje: `Bienvenido a Adulam Bolivia, ${usuario.nombre}`,
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        nivelSeguridadPassword: usuario.nivelSeguridadPassword,
      },
    };
  }

  // Punto 13: Registrar evento SALIDA
  async logout(user: any, ip: string, userAgent: string) {
    await this.logsService.registrarEvento({
      usuarioId: user?.id ?? null,
      usuarioNombre: user?.nombre || 'Usuario',
      ip,
      evento: EventoAcceso.SALIDA,
      userAgent,
    });
    return { mensaje: 'Sesión cerrada y registrada en auditoría' };
  }

  // Punto 12: Solicitud de recuperación de contraseña
  async forgotPassword(dto: ForgotPasswordDto) {
    const usuario = await this.usersRepo.findOne({ where: { email: dto.email } });
    if (!usuario) {
      throw new NotFoundException('No existe un usuario registrado con ese correo electrónico');
    }

    const codigo = Math.floor(100000 + Math.random() * 900000).toString();
    usuario.codigoRecuperacion = codigo;
    usuario.expiracionCodigo = new Date(Date.now() + 15 * 60 * 1000); // 15 min
    await this.usersRepo.save(usuario);

    return {
      mensaje:
        'Código de recuperación generado correctamente. Revisa tu bandeja o usa el código de verificación.',
      // Se devuelve codigoDemo para facilitar pruebas locales sin servidor SMTP
      codigoDemo: codigo,
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const usuario = await this.usersRepo.findOne({ where: { email: dto.email } });
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (
      !usuario.codigoRecuperacion ||
      usuario.codigoRecuperacion !== dto.codigo ||
      !usuario.expiracionCodigo ||
      usuario.expiracionCodigo < new Date()
    ) {
      throw new BadRequestException('El código de recuperación es inválido o ha expirado');
    }

    const seguridad = this.evaluarPassword(dto.nuevaPassword);
    if (seguridad === 'Débil') {
      throw new BadRequestException(
        'La nueva contraseña es muy Débil. Usa mayúsculas, números o símbolos.',
      );
    }

    usuario.password = await bcrypt.hash(dto.nuevaPassword, 10);
    usuario.nivelSeguridadPassword = seguridad;
    usuario.codigoRecuperacion = null;
    usuario.expiracionCodigo = null;
    usuario.intentosFallidos = 0;
    usuario.bloqueadoHasta = null;
    await this.usersRepo.save(usuario);

    return {
      mensaje: 'Contraseña restablecida con éxito. Ya puedes iniciar sesión.',
      seguridad,
    };
  }
}
