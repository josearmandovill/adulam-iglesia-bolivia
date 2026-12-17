import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccessLog, EventoAcceso } from './entities/access-log.entity';

@Injectable()
export class LogsService {
  constructor(
    @InjectRepository(AccessLog)
    private readonly logsRepo: Repository<AccessLog>,
  ) {}

  parseBrowser(userAgent: string = ''): string {
    if (!userAgent) return 'Desconocido';
    if (userAgent.includes('Edg/')) return 'Microsoft Edge';
    if (userAgent.includes('Chrome/') && !userAgent.includes('Edg/')) return 'Google Chrome';
    if (userAgent.includes('Firefox/')) return 'Mozilla Firefox';
    if (userAgent.includes('Safari/') && !userAgent.includes('Chrome/')) return 'Apple Safari';
    if (userAgent.includes('Mobile')) return 'Navegador Móvil';
    return userAgent.slice(0, 60);
  }

  async registrarEvento(params: {
    usuarioId?: number | null;
    usuarioNombre: string;
    ip: string;
    evento: EventoAcceso;
    userAgent?: string;
  }) {
    const log = this.logsRepo.create({
      usuarioId: params.usuarioId ?? null,
      usuarioNombre: params.usuarioNombre,
      ip: params.ip || '127.0.0.1',
      evento: params.evento,
      browser: this.parseBrowser(params.userAgent),
    });
    return this.logsRepo.save(log);
  }

  findAll() {
    return this.logsRepo.find({
      order: { fechaHora: 'DESC' },
      take: 200,
    });
  }
}
