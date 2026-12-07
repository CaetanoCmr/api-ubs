import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrdemProducao } from './ordem-producao.entity';
import {
  AtualizarOrdemProducaoDto,
  CriarOrdemProducaoDto,
} from './ordens-producao.dto';
import { StatusOrdem } from './status-ordem';

@Injectable()
export class OrdensProducaoService {
  constructor(
    @InjectRepository(OrdemProducao)
    private readonly ordens: Repository<OrdemProducao>,
  ) {}

  listar(status?: StatusOrdem): Promise<OrdemProducao[]> {
    return this.ordens.find({
      where: status === undefined ? {} : { status },
      order: { id: 'ASC' },
    });
  }

  async buscar(id: number): Promise<OrdemProducao> {
    const ordem = await this.ordens.findOneBy({ id });
    if (!ordem) throw this.naoEncontrada(id);
    return ordem;
  }

  criar(dados: CriarOrdemProducaoDto): Promise<OrdemProducao> {
    return this.ordens.save(this.ordens.create(dados));
  }

  atualizar(
    id: number,
    dados: AtualizarOrdemProducaoDto,
  ): Promise<OrdemProducao> {
    return this.alterar(id, (ordem) => ordem.alterarPlanejamento(dados));
  }

  alterarStatus(id: number, status: StatusOrdem): Promise<OrdemProducao> {
    return this.alterar(id, (ordem) => ordem.alterarStatus(status));
  }

  private alterar(
    id: number,
    aplicar: (ordem: OrdemProducao) => void,
  ): Promise<OrdemProducao> {
    return this.ordens.manager.transaction(async (manager) => {
      const repositorio = manager.getRepository(OrdemProducao);
      // O bloqueio mantém a leitura do status e a gravação na mesma transação.
      const ordem = await repositorio.findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!ordem) throw this.naoEncontrada(id);

      aplicar(ordem);
      return repositorio.save(ordem);
    });
  }

  private naoEncontrada(id: number): NotFoundException {
    return new NotFoundException(`Ordem de produção ${id} não encontrada.`);
  }
}
