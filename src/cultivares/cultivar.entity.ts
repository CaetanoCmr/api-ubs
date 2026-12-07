import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('cultivares')
@Unique('uq_cultivares_codigo', ['codigo'])
export class Cultivar {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ example: 'CV-SJ01' })
  @Column({ type: 'varchar', length: 30 })
  codigo!: string;

  @ApiProperty({ example: 'Soja Horizonte' })
  @Column({ type: 'varchar', length: 120 })
  nome!: string;

  @ApiProperty({ example: 'Glycine max' })
  @Column({ type: 'varchar', length: 100 })
  especie!: string;
}
