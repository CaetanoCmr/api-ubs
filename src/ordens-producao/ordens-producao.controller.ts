import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { IdPipe, PatchNaoVazioPipe } from '../comum/validacao';
import { OrdemProducao } from './ordem-producao.entity';
import {
  AlterarStatusOrdemDto,
  AtualizarOrdemProducaoDto,
  CriarOrdemProducaoDto,
  FiltrarOrdensDto,
} from './ordens-producao.dto';
import { OrdensProducaoService } from './ordens-producao.service';

@ApiTags('Ordens de Produção')
@Controller('ordens-producao')
export class OrdensProducaoController {
  constructor(private readonly ordens: OrdensProducaoService) {}

  @Get()
  @ApiOkResponse({ type: OrdemProducao, isArray: true })
  listar(@Query() filtros: FiltrarOrdensDto): Promise<OrdemProducao[]> {
    return this.ordens.listar(filtros.status);
  }

  @Get(':id')
  @ApiOkResponse({ type: OrdemProducao })
  buscar(@Param('id', IdPipe) id: number): Promise<OrdemProducao> {
    return this.ordens.buscar(id);
  }

  @Post()
  @ApiCreatedResponse({ type: OrdemProducao })
  criar(@Body() dados: CriarOrdemProducaoDto): Promise<OrdemProducao> {
    return this.ordens.criar(dados);
  }

  @Patch(':id')
  @ApiOkResponse({ type: OrdemProducao })
  atualizar(
    @Param('id', IdPipe) id: number,
    @Body(PatchNaoVazioPipe) dados: AtualizarOrdemProducaoDto,
  ): Promise<OrdemProducao> {
    return this.ordens.atualizar(id, dados);
  }

  @Patch(':id/status')
  @ApiOkResponse({ type: OrdemProducao })
  alterarStatus(
    @Param('id', IdPipe) id: number,
    @Body() dados: AlterarStatusOrdemDto,
  ): Promise<OrdemProducao> {
    return this.ordens.alterarStatus(id, dados.status);
  }
}
