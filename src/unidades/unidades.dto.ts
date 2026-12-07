import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn } from 'class-validator';
import {
  CodigoCadastro,
  InteiroPositivo,
  PADRAO_CODIGO,
  TextoObrigatorio,
} from '../comum/validacao';

const UFS = [
  'AC',
  'AL',
  'AP',
  'AM',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MT',
  'MS',
  'MG',
  'PA',
  'PB',
  'PR',
  'PE',
  'PI',
  'RJ',
  'RN',
  'RS',
  'RO',
  'RR',
  'SC',
  'SP',
  'SE',
  'TO',
];

export class CriarUnidadeDto {
  @ApiProperty({ example: 'UBS-01', pattern: PADRAO_CODIGO.source })
  @CodigoCadastro()
  codigo!: string;

  @ApiProperty({ example: 'UBS Vale Verde', maxLength: 120 })
  @TextoObrigatorio(120)
  nome!: string;

  @ApiProperty({ example: 'Sorriso', maxLength: 100 })
  @TextoObrigatorio(100)
  municipio!: string;

  @ApiProperty({ example: 'MT', enum: UFS })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsIn(UFS, { message: 'uf deve ser uma sigla brasileira válida' })
  uf!: string;

  @ApiProperty({ example: 120000, type: 'integer', minimum: 1 })
  @InteiroPositivo()
  capacidadeKg!: number;
}

export class AtualizarUnidadeDto extends PartialType(CriarUnidadeDto, {
  skipNullProperties: false,
}) {}
