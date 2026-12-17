import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMiembroDto {
  @ApiProperty({ example: 'María Elena Mamani' })
  @IsNotEmpty({ message: 'El nombre completo del miembro es obligatorio' })
  @IsString()
  @Length(3, 120, { message: 'El nombre debe tener entre 3 y 120 caracteres' })
  nombreCompleto: string;

  @ApiPropertyOptional({ example: '8452190 LP' })
  @IsOptional()
  @IsString()
  ci?: string;

  @ApiProperty({ example: '71234567' })
  @IsNotEmpty({ message: 'El teléfono o celular de contacto es obligatorio' })
  @IsString()
  telefono: string;

  @ApiPropertyOptional({ example: 'maria.mamani@gmail.com' })
  @IsOptional()
  @IsEmail({}, { message: 'Formato de correo inválido' })
  email?: string;

  @ApiPropertyOptional({ example: 'Zona Sopocachi, Calle 20 de Octubre' })
  @IsOptional()
  @IsString()
  direccion?: string;

  @ApiProperty({ example: 'Alabanza' })
  @IsNotEmpty({ message: 'Debe seleccionar un ministerio o grupo' })
  @IsString()
  ministerio: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  bautizado?: boolean;

  @ApiPropertyOptional({ example: '1998-05-14' })
  @IsOptional()
  @IsString()
  fechaNacimiento?: string;
}

export class UpdateMiembroDto extends CreateMiembroDto {}
