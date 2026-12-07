import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cultivar } from './cultivar.entity';
import { AtualizarCultivarDto, CriarCultivarDto } from './cultivares.dto';

@Injectable()
export class CultivaresService {
  constructor(
    @InjectRepository(Cultivar)
    private readonly cultivares: Repository<Cultivar>,
  ) {}

  listar(): Promise<Cultivar[]> {
    return this.cultivares.find({ order: { id: 'ASC' } });
  }

  buscar(id: number): Promise<Cultivar> {
    return this.buscarEm(this.cultivares, id);
  }

  criar(dados: CriarCultivarDto): Promise<Cultivar> {
    return this.cultivares.save(this.cultivares.create(dados));
  }

  atualizar(id: number, dados: AtualizarCultivarDto): Promise<Cultivar> {
    return this.cultivares.manager.transaction(async (manager) => {
      const repositorio = manager.getRepository(Cultivar);
      const resultado = await repositorio.update(id, dados);
      if (!resultado.affected) throw this.naoEncontrada(id);
      return this.buscarEm(repositorio, id);
    });
  }

  async remover(id: number): Promise<void> {
    const resultado = await this.cultivares.delete(id);
    if (!resultado.affected) throw this.naoEncontrada(id);
  }

  private async buscarEm(
    repositorio: Repository<Cultivar>,
    id: number,
  ): Promise<Cultivar> {
    const cultivar = await repositorio.findOneBy({ id });
    if (!cultivar) throw this.naoEncontrada(id);
    return cultivar;
  }

  private naoEncontrada(id: number): NotFoundException {
    return new NotFoundException(`Cultivar ${id} não encontrada.`);
  }
}
