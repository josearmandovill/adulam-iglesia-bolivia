import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'Juan Pérez' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @IsString()
  nombre: string;

  @ApiProperty({ example: 'juan@adulam.bo' })
  @IsEmail({}, { message: 'Debe ingresar un correo electrónico válido' })
  email: string;

  @ApiProperty({ example: 'Iglesia2026!' })
  @IsNotEmpty({ message: 'La contraseña es requerida' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password: string;
}

export class LoginDto {
  @ApiProperty({ example: 'admin@adulam.bo' })
  @IsEmail({}, { message: 'Correo electrónico inválido' })
  email: string;

  @ApiProperty({ example: 'Adulam2026!' })
  @IsNotEmpty({ message: 'La contraseña es requerida' })
  password: string;

  @ApiProperty({ example: 'aB3xK' })
  @IsNotEmpty({ message: 'El código CAPTCHA es obligatorio' })
  captcha: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'admin@adulam.bo' })
  @IsEmail({}, { message: 'Ingrese un correo electrónico válido' })
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'admin@adulam.bo' })
  @IsEmail({}, { message: 'Correo inválido' })
  email: string;

  @ApiProperty({ example: '482910' })
  @IsNotEmpty({ message: 'El código de verificación es obligatorio' })
  codigo: string;

  @ApiProperty({ example: 'NuevaClave2026!' })
  @MinLength(6, { message: 'La nueva contraseña debe tener al menos 6 caracteres' })
  nuevaPassword: string;
}
