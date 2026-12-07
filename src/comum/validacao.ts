import {
  applyDecorators,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsInt, IsString, Length, Matches, Max, Min } from 'class-validator';

const MAXIMO_INTEIRO_POSTGRES = 2_147_483_647;
export const PADRAO_CODIGO = /^[A-Z0-9][A-Z0-9-]{1,29}$/;

export function TextoObrigatorio(tamanhoMaximo: number) {
  return applyDecorators(
    Transform(({ value }) =>
      typeof value === 'string' ? value.trim() : value,
    ),
    IsString(),
    Length(1, tamanhoMaximo),
  );
}

export function CodigoCadastro() {
  return applyDecorators(
    Transform(({ value }) =>
      typeof value === 'string' ? value.trim().toUpperCase() : value,
    ),
    IsString(),
    Matches(PADRAO_CODIGO, {
      message:
        'codigo deve ter de 2 a 30 caracteres entre letras, números e hífens',
    }),
  );
}

export function InteiroPositivo() {
  return applyDecorators(IsInt(), Min(1), Max(MAXIMO_INTEIRO_POSTGRES));
}

@Injectable()
export class IdPipe implements PipeTransform<string, number> {
  transform(valor: string): number {
    const id = Number(valor);
    if (!/^\d+$/.test(valor) || id < 1 || id > MAXIMO_INTEIRO_POSTGRES) {
      throw new BadRequestException(
        'O identificador deve ser um inteiro positivo válido.',
      );
    }
    return id;
  }
}

@Injectable()
export class PatchNaoVazioPipe implements PipeTransform<object, object> {
  transform(valor: object): object {
    if (Object.values(valor).every((campo) => campo === undefined)) {
      throw new BadRequestException(
        'Informe pelo menos um campo para atualizar.',
      );
    }
    return valor;
  }
}
