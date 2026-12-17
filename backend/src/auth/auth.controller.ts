import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import * as svgCaptcha from 'svg-captcha';
import { AuthService } from './auth.service';
import {
  RegisterDto,
  LoginDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Autenticación y Seguridad')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('captcha')
  @ApiOperation({ summary: 'Generar imagen SVG CAPTCHA para el login (Punto 10)' })
  getCaptcha(@Req() req: any, @Res() res: Response) {
    const captcha = svgCaptcha.create({
      size: 5,
      noise: 2,
      color: true,
      background: '#f1f5f9',
    });
    req.session.captcha = captcha.text;
    res.type('svg');
    res.send(captcha.data);
  }

  @Post('register')
  @ApiOperation({ summary: 'Registrar nuevo usuario con validación de fortaleza de contraseña (Punto 9)' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Iniciar sesión con CAPTCHA, bloqueo tras 3 intentos y log de acceso (Puntos 10, 11, 13)' })
  async login(@Body() dto: LoginDto, @Req() req: any) {
    const sessionCaptcha = req.session?.captcha;
    if (req.session) {
      req.session.captcha = null; // Invalidar captcha usado
    }
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      req.socket?.remoteAddress ||
      '127.0.0.1';
    const userAgent = req.headers['user-agent'] || '';

    return this.authService.login(dto, sessionCaptcha, ip, userAgent);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cerrar sesión y registrar evento SALIDA en auditoría (Punto 13)' })
  logout(@Req() req: any) {
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      req.socket?.remoteAddress ||
      '127.0.0.1';
    const userAgent = req.headers['user-agent'] || '';
    return this.authService.logout(req.user, ip, userAgent);
  }

  @Post('forgot-password')
  @ApiOperation({ summary: 'Solicitar código para recuperar contraseña olvidada (Punto 12)' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Restablecer contraseña usando el código de recuperación (Punto 12)' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }
}
