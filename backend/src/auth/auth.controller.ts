import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtService } from '@nestjs/jwt';
import * as svgCaptcha from 'svg-captcha';
import { AuthService } from './auth.service';
import {
  RegisterDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Autenticación y Seguridad')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  @Get('captcha')
  @ApiOperation({ summary: 'Generar CAPTCHA SVG con token firmado (sin cookies)' })
  getCaptcha() {
    const captcha = svgCaptcha.create({
      size: 5,
      noise: 2,
      color: true,
      background: '#f8fafc',
    });

    const captchaToken = this.jwtService.sign(
      { captcha: captcha.text.toLowerCase() },
      { expiresIn: '10m' },
    );

    return {
      svg: captcha.data,
      captchaToken,
    };
  }

  @Post('register')
  @ApiOperation({
    summary: 'Registrar nuevo usuario con validación de fortaleza de contraseña (Punto 9)',
  })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Iniciar sesión validando CAPTCHA firmado' })
  async login(@Body() body: any, @Req() req: any) {
    const { email, password, captcha, captchaToken } = body;

    if (!captchaToken || !captcha) {
      throw new UnauthorizedException('El código CAPTCHA es incorrecto o ha expirado');
    }

    let payload: any;
    try {
      payload = this.jwtService.verify(captchaToken);
    } catch {
      throw new UnauthorizedException('El código CAPTCHA ha expirado, recárgalo');
    }

    if (payload.captcha !== String(captcha).trim().toLowerCase()) {
      throw new UnauthorizedException('El código CAPTCHA es incorrecto o ha expirado');
    }

    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      '127.0.0.1';
    const userAgent = req.headers['user-agent'] || '';

    return this.authService.login(email, password, ip, userAgent);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Cerrar sesión y registrar evento SALIDA en auditoría (Punto 13)',
  })
  logout(@Req() req: any) {
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      '127.0.0.1';
    const userAgent = req.headers['user-agent'] || '';
    return this.authService.logout(req.user, ip, userAgent);
  }

  @Post('forgot-password')
  @ApiOperation({
    summary: 'Solicitar código para recuperar contraseña olvidada (Punto 12)',
  })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @ApiOperation({
    summary: 'Restablecer contraseña usando el código de recuperación (Punto 12)',
  })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }
}
