import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cultivar } from './cultivar.entity';
import { CultivaresController } from './cultivares.controller';
import { CultivaresService } from './cultivares.service';

@Module({
  imports: [TypeOrmModule.forFeature([Cultivar])],
  controllers: [CultivaresController],
  providers: [CultivaresService],
})
export class CultivaresModule {}
