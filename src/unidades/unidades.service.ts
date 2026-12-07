import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Unidade } from './unidade.entity';
import { AtualizarUnidadeDto, CriarUnidadeDto } from './unidades.dto';

@Injectable()
export class UnidadesService {
  constructor(
    @InjectRepository(Unidade)
    private readonly unidades: Repository<Unidade>,
  ) {}

  listar(): Promise<Unidade[]> {
    return this.unidades.find({ order: { id: 'ASC' } });
  }

  buscar(id: number): Promise<Unidade> {
    return this.buscarEm(this.unidades, id);
  }

  criar(dados: CriarUnidadeDto): Promise<Unidade> {
    return this.unidades.save(this.unidades.create(dados));
  }

  atualizar(id: number, dados: AtualizarUnidadeDto): Promise<Unidade> {
    return this.unidades.manager.transaction(async (manager) => {
      const repositorio = manager.getRepository(Unidade);
      const resultado = await repositorio.update(id, dados);
      if (!resultado.affected) throw this.naoEncontrada(id);
      return this.buscarEm(repositorio, id);
    });
  }

  async remover(id: number): Promise<void> {
    const resultado = await this.unidades.delete(id);
    if (!resultado.affected) throw this.naoEncontrada(id);
  }

  private async buscarEm(
    repositorio: Repository<Unidade>,
    id: number,
  ): Promise<Unidade> {
    const unidade = await repositorio.findOneBy({ id });
    if (!unidade) throw this.naoEncontrada(id);
    return unidade;
  }

  private naoEncontrada(id: number): NotFoundException {
    return new NotFoundException(`Unidade ${id} não encontrada.`);
  }
}
