import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PublicacionesService } from './publicaciones.service';
import { CreatePublicacionDto, UpdatePublicacionDto } from './dto/publicacion.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { RolUsuario } from '../users/entities/user.entity';

const storageConfig = diskStorage({
  destination: './uploads',
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
  },
});

const imageFilter = (_req: any, file: Express.Multer.File, cb: any) => {
  if (!file.mimetype.match(/^image\/(jpg|jpeg|png|gif|webp)$/)) {
    return cb(new BadRequestException('Solo se permiten imágenes (JPG, PNG, GIF, WEBP)'), false);
  }
  cb(null, true);
};

@ApiTags('Muro Comunitario y Devocionales')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('publicaciones')
export class PublicacionesController {
  constructor(private readonly pubService: PublicacionesService) {}

  @Get()
  findAll() {
    return this.pubService.findAll();
  }

  @Post()
  @Roles(RolUsuario.ADMIN, RolUsuario.LIDER)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: storageConfig,
      fileFilter: imageFilter,
      limits: { fileSize: 5 * 1024 * 1024 }, // Máximo 5 MB
    }),
  )
  create(
    @Body() dto: CreatePublicacionDto,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
  ) {
    const rutaImagen = file ? `/uploads/${file.filename}` : null;
    return this.pubService.create(dto, req.user.id, rutaImagen);
  }

  @Put(':id')
  @Roles(RolUsuario.ADMIN, RolUsuario.LIDER)
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: storageConfig,
      fileFilter: imageFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePublicacionDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const rutaImagen = file ? `/uploads/${file.filename}` : undefined;
    return this.pubService.update(+id, dto, rutaImagen);
  }

  @Delete(':id')
  @Roles(RolUsuario.ADMIN, RolUsuario.LIDER)
  remove(@Param('id') id: string) {
    return this.pubService.softRemove(+id);
  }
}
