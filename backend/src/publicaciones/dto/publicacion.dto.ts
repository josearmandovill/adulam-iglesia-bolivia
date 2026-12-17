import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePublicacionDto {
  @ApiProperty({ example: 'Culto Unido de Jóvenes - Este Sábado' })
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @IsString()
  titulo: string;

  @ApiPropertyOptional({ example: 'Evento / Culto' })
  @IsOptional()
  @IsString()
  categoria?: string;

  @ApiProperty({ example: 'Les invitamos este sábado a las 19:00 hrs en el templo central.' })
  @IsNotEmpty({ message: 'El contenido no puede estar vacío' })
  @IsString()
  contenido: string;

  @ApiPropertyOptional({ example: '/uploads/1734270000-culto.jpg' })
  @IsOptional()
  @IsString()
  imagen?: string;

}

export class UpdatePublicacionDto extends CreatePublicacionDto {}
