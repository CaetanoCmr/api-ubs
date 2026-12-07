import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  CodigoCadastro,
  PADRAO_CODIGO,
  TextoObrigatorio,
} from '../comum/validacao';

export class CriarCultivarDto {
  @ApiProperty({ example: 'CV-SJ01', pattern: PADRAO_CODIGO.source })
  @CodigoCadastro()
  codigo!: string;

  @ApiProperty({ example: 'Soja Horizonte', maxLength: 120 })
  @TextoObrigatorio(120)
  nome!: string;

  @ApiProperty({ example: 'Glycine max', maxLength: 100 })
  @TextoObrigatorio(100)
  especie!: string;
}

export class AtualizarCultivarDto extends PartialType(CriarCultivarDto, {
  skipNullProperties: false,
}) {}
