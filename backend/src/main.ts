import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as session from 'express-session';
import * as cookieParser from 'cookie-parser';
import * as express from 'express';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import * as session from 'express-session';
import * as cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Crear carpeta uploads si no existe y exponerla públicamente
  const uploadDir = join(process.cwd(), 'uploads');
  if (!existsSync(uploadDir)) {
    mkdirSync(uploadDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadDir));

  app.setGlobalPrefix('api');
  // ... el resto de tu código en main.ts queda igual ...

  app.use('/uploads', express.static(join(process.cwd(), 'uploads')));

  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.use(cookieParser());
  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'adulam_captcha_secret_2026',
      resave: false,
      saveUninitialized: true,
      cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 15, // 15 minutos
        sameSite: 'lax',
      },
    }),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  // Configuración Swagger (Punto 15)
  const config = new DocumentBuilder()
    .setTitle('API Iglesia Adulam Bolivia')
    .setDescription(
      'Documentación oficial de la API REST para gestión de miembros, publicaciones, auditoría de accesos, reportes PDF y asistente pastoral de Adulam Bolivia.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🚀 Servidor NestJS Adulam Bolivia corriendo en: http://localhost:${port}/api`);
  console.log(`📚 Documentación Swagger disponible en: http://localhost:${port}/api/docs`);


  const isProd = process.env.NODE_ENV === 'production';
  const expressApp = app.getHttpAdapter().getInstance();
expressApp.set('trust proxy', 1);

app.enableCors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

app.use(cookieParser());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'adulam_captcha_secret_2026',
    resave: false,
    saveUninitialized: false,
    proxy: isProd,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 15, // 15 minutos
      sameSite: isProd ? 'none' : 'lax',
      secure: isProd, // En Render (HTTPS) debe ser true
    },
  }),
);
}
bootstrap();