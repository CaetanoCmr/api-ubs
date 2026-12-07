import 'reflect-metadata';
import 'dotenv/config';
import { join } from 'node:path';
import { DataSource, DataSourceOptions } from 'typeorm';
import { Cultivar } from '../cultivares/cultivar.entity';
import { OrdemProducao } from '../ordens-producao/ordem-producao.entity';
import { Unidade } from '../unidades/unidade.entity';

export const opcoesBanco = {
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USUARIO ?? 'ubs',
  password: process.env.DB_SENHA ?? 'ubs_local',
  database: process.env.DB_NOME ?? 'ubs',
  entities: [Unidade, Cultivar, OrdemProducao],
  migrations: [join(__dirname, 'migracoes', '*.{ts,js}')],
  synchronize: false,
} satisfies DataSourceOptions;

export default new DataSource(opcoesBanco);
