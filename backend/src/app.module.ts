import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { MiembrosModule } from './miembros/miembros.module';
import { PublicacionesModule } from './publicaciones/publicaciones.module';
import { LogsModule } from './logs/logs.module';
import { ReportesModule } from './reportes/reportes.module';
import { AsistenteModule } from './asistente/asistente.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 3306),
        username: config.get<string>('DB_USER', 'root'),
        password: config.get<string>('DB_PASS', ''),
        database: config.get<string>('DB_NAME', 'adulam_iglesia'),
        autoLoadEntities: true,
        synchronize: true, // Crea tablas automáticamente en desarrollo
      }),
    }),
    UsersModule,
    LogsModule,
    AuthModule,
    MiembrosModule,
    PublicacionesModule,
    ReportesModule,
    AsistenteModule,
  ],
})
export class AppModule {}