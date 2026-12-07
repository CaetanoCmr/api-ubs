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
import { Unidade } from './unidade.entity';
import { AtualizarUnidadeDto, CriarUnidadeDto } from './unidades.dto';
import { UnidadesService } from './unidades.service';

@ApiTags('Unidades')
@Controller('unidades')
export class UnidadesController {
  constructor(private readonly unidades: UnidadesService) {}

  @Get()
  @ApiOkResponse({ type: Unidade, isArray: true })
  listar(): Promise<Unidade[]> {
    return this.unidades.listar();
  }

  @Get(':id')
  @ApiOkResponse({ type: Unidade })
  buscar(@Param('id', IdPipe) id: number): Promise<Unidade> {
    return this.unidades.buscar(id);
  }

  @Post()
  @ApiCreatedResponse({ type: Unidade })
  criar(@Body() dados: CriarUnidadeDto): Promise<Unidade> {
    return this.unidades.criar(dados);
  }

  @Patch(':id')
  @ApiOkResponse({ type: Unidade })
  atualizar(
    @Param('id', IdPipe) id: number,
    @Body(PatchNaoVazioPipe) dados: AtualizarUnidadeDto,
  ): Promise<Unidade> {
    return this.unidades.atualizar(id, dados);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remover(@Param('id', IdPipe) id: number): Promise<void> {
    return this.unidades.remover(id);
  }
}
