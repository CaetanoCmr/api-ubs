import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { opcoesBanco } from './banco/data-source';
import { ErroPostgresFilter } from './banco/erro-postgres.filter';
import { CultivaresModule } from './cultivares/cultivares.module';
import { OrdensProducaoModule } from './ordens-producao/ordens-producao.module';
import { UnidadesModule } from './unidades/unidades.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({ ...opcoesBanco, retryAttempts: 1 }),
    UnidadesModule,
    CultivaresModule,
    OrdensProducaoModule,
  ],
  providers: [{ provide: APP_FILTER, useClass: ErroPostgresFilter }],
})
export class AppModule {}
