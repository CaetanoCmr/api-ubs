import { ApiProperty } from '@nestjs/swagger';
import { Check, Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('unidades')
@Unique('uq_unidades_codigo', ['codigo'])
@Check('ck_unidades_capacidade_positiva', '"capacidade_kg" > 0')
export class Unidade {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ example: 'UBS-01' })
  @Column({ type: 'varchar', length: 30 })
  codigo!: string;

  @ApiProperty({ example: 'UBS Vale Verde' })
  @Column({ type: 'varchar', length: 120 })
  nome!: string;

  @ApiProperty({ example: 'Sorriso' })
  @Column({ type: 'varchar', length: 100 })
  municipio!: string;

  @ApiProperty({ example: 'MT' })
  @Column({ type: 'varchar', length: 2 })
  uf!: string;

  @ApiProperty({ example: 120000 })
  @Column({ name: 'capacidade_kg', type: 'integer' })
  capacidadeKg!: number;
}
