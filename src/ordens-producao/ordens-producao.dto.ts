import {
  ApiProperty,
  ApiPropertyOptional,
  OmitType,
  PartialType,
} from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import {
  CodigoCadastro,
  InteiroPositivo,
  PADRAO_CODIGO,
} from '../comum/validacao';
import { StatusOrdem } from './status-ordem';

export class CriarOrdemProducaoDto {
  @ApiProperty({ example: 'OP-001', pattern: PADRAO_CODIGO.source })
  @CodigoCadastro()
  codigo!: string;

  @ApiProperty({ example: 1, type: 'integer', minimum: 1 })
  @InteiroPositivo()
  unidadeId!: number;

  @ApiProperty({ example: 1, type: 'integer', minimum: 1 })
  @InteiroPositivo()
  cultivarId!: number;

  @ApiProperty({ example: 18000, type: 'integer', minimum: 1 })
  @InteiroPositivo()
  quantidadePrevistaKg!: number;
}

export class AtualizarOrdemProducaoDto extends PartialType(
  OmitType(CriarOrdemProducaoDto, ['codigo'] as const),
  { skipNullProperties: false },
) {}

export class AlterarStatusOrdemDto {
  @ApiProperty({
    enum: StatusOrdem,
    enumName: 'StatusOrdem',
    example: StatusOrdem.EM_BENEFICIAMENTO,
  })
  @IsEnum(StatusOrdem)
  status!: StatusOrdem;
}

export class FiltrarOrdensDto {
  @ApiPropertyOptional({ enum: StatusOrdem, enumName: 'StatusOrdem' })
  @IsOptional()
  @IsEnum(StatusOrdem)
  status?: StatusOrdem;
}
