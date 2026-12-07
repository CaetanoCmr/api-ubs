import { ConflictException } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Cultivar } from '../cultivares/cultivar.entity';
import { Unidade } from '../unidades/unidade.entity';
import { StatusOrdem } from './status-ordem';

const transicoes: Readonly<Record<StatusOrdem, readonly StatusOrdem[]>> = {
  [StatusOrdem.PLANEJADA]: [
    StatusOrdem.EM_BENEFICIAMENTO,
    StatusOrdem.CANCELADA,
  ],
  [StatusOrdem.EM_BENEFICIAMENTO]: [
    StatusOrdem.CONCLUIDA,
    StatusOrdem.CANCELADA,
  ],
  [StatusOrdem.CONCLUIDA]: [],
  [StatusOrdem.CANCELADA]: [],
};

type DadosPlanejamento = Partial<
  Pick<OrdemProducao, 'unidadeId' | 'cultivarId' | 'quantidadePrevistaKg'>
>;

@Entity('ordens_producao')
@Unique('uq_ordens_codigo', ['codigo'])
@Index('ix_ordens_unidade', ['unidadeId'])
@Index('ix_ordens_cultivar', ['cultivarId'])
@Check('ck_ordens_quantidade_positiva', '"quantidade_prevista_kg" > 0')
export class OrdemProducao {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ example: 'OP-001' })
  @Column({ type: 'varchar', length: 30 })
  codigo!: string;

  @ApiProperty({ example: 1 })
  @Column({ name: 'unidade_id', type: 'integer' })
  unidadeId!: number;

  @ManyToOne(() => Unidade, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'unidade_id',
    foreignKeyConstraintName: 'fk_ordens_unidade',
  })
  unidade?: Unidade;

  @ApiProperty({ example: 1 })
  @Column({ name: 'cultivar_id', type: 'integer' })
  cultivarId!: number;

  @ManyToOne(() => Cultivar, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'cultivar_id',
    foreignKeyConstraintName: 'fk_ordens_cultivar',
  })
  cultivar?: Cultivar;

  @ApiProperty({ example: 18000 })
  @Column({ name: 'quantidade_prevista_kg', type: 'integer' })
  quantidadePrevistaKg!: number;

  @ApiProperty({ enum: StatusOrdem, enumName: 'StatusOrdem' })
  @Column({
    type: 'enum',
    enum: StatusOrdem,
    enumName: 'status_ordem',
    default: StatusOrdem.PLANEJADA,
  })
  status: StatusOrdem = StatusOrdem.PLANEJADA;

  @ApiProperty({ type: String, format: 'date-time' })
  @CreateDateColumn({ name: 'criada_em', type: 'timestamptz' })
  criadaEm!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  @UpdateDateColumn({ name: 'atualizada_em', type: 'timestamptz' })
  atualizadaEm!: Date;

  alterarPlanejamento(dados: DadosPlanejamento): void {
    if (this.status !== StatusOrdem.PLANEJADA) {
      throw new ConflictException(
        'Só é possível editar o planejamento de uma ordem planejada.',
      );
    }
    this.unidadeId = dados.unidadeId ?? this.unidadeId;
    this.cultivarId = dados.cultivarId ?? this.cultivarId;
    this.quantidadePrevistaKg =
      dados.quantidadePrevistaKg ?? this.quantidadePrevistaKg;
  }

  alterarStatus(destino: StatusOrdem): void {
    if (destino === this.status) return;
    if (!transicoes[this.status].includes(destino)) {
      throw new ConflictException(
        `Transição de ${this.status} para ${destino} não permitida.`,
      );
    }
    this.status = destino;
  }
}
