import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdemProducao } from './ordem-producao.entity';
import { OrdensProducaoController } from './ordens-producao.controller';
import { OrdensProducaoService } from './ordens-producao.service';

@Module({
  imports: [TypeOrmModule.forFeature([OrdemProducao])],
  controllers: [OrdensProducaoController],
  providers: [OrdensProducaoService],
})
export class OrdensProducaoModule {}
