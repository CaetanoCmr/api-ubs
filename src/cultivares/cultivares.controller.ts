import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { IdPipe, PatchNaoVazioPipe } from '../comum/validacao';
import { Cultivar } from './cultivar.entity';
import { AtualizarCultivarDto, CriarCultivarDto } from './cultivares.dto';
import { CultivaresService } from './cultivares.service';

@ApiTags('Cultivares')
@Controller('cultivares')
export class CultivaresController {
  constructor(private readonly cultivares: CultivaresService) {}

  @Get()
  @ApiOkResponse({ type: Cultivar, isArray: true })
  listar(): Promise<Cultivar[]> {
    return this.cultivares.listar();
  }

  @Get(':id')
  @ApiOkResponse({ type: Cultivar })
  buscar(@Param('id', IdPipe) id: number): Promise<Cultivar> {
    return this.cultivares.buscar(id);
  }

  @Post()
  @ApiCreatedResponse({ type: Cultivar })
  criar(@Body() dados: CriarCultivarDto): Promise<Cultivar> {
    return this.cultivares.criar(dados);
  }

  @Patch(':id')
  @ApiOkResponse({ type: Cultivar })
  atualizar(
    @Param('id', IdPipe) id: number,
    @Body(PatchNaoVazioPipe) dados: AtualizarCultivarDto,
  ): Promise<Cultivar> {
    return this.cultivares.atualizar(id, dados);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remover(@Param('id', IdPipe) id: number): Promise<void> {
    return this.cultivares.remover(id);
  }
}
