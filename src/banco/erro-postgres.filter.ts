import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { QueryFailedError } from 'typeorm';

const cadastrosPorChaveEstrangeira: Readonly<Record<string, string>> = {
  fk_ordens_unidade: 'unidade',
  fk_ordens_cultivar: 'cultivar',
};

@Catch(QueryFailedError)
export class ErroPostgresFilter implements ExceptionFilter<QueryFailedError> {
  private readonly logger = new Logger(ErroPostgresFilter.name);

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(erro: QueryFailedError, host: ArgumentsHost): void {
    const postgres = erro.driverError as { code?: string; constraint?: string };
    const contexto = host.switchToHttp();
    const metodo = contexto.getRequest<{ method: string }>().method;
    const resposta = this.traduzir(postgres, metodo);
    this.adapterHost.httpAdapter.reply(
      contexto.getResponse(),
      resposta,
      resposta.statusCode,
    );
  }

  private traduzir(
    postgres: { code?: string; constraint?: string },
    metodo: string,
  ) {
    if (postgres.code === '23505') {
      return {
        statusCode: HttpStatus.CONFLICT,
        message: 'Já existe um registro com esse código neste módulo.',
      };
    }

    const cadastro = cadastrosPorChaveEstrangeira[postgres.constraint ?? ''];
    if (postgres.code === '23503' && cadastro) {
      if (metodo === 'DELETE') {
        return {
          statusCode: HttpStatus.CONFLICT,
          message: `A ${cadastro} está vinculada a uma ordem de produção.`,
        };
      }

      return {
        statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        message: `Informe o identificador de uma ${cadastro} existente.`,
      };
    }

    this.logger.error(
      `Falha de consulta ao PostgreSQL (${postgres.code ?? 'sem código'}).`,
    );
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Falha ao acessar o banco de dados.',
    };
  }
}
