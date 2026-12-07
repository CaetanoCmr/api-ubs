import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function iniciar(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const configuracao = new DocumentBuilder()
    .setTitle('API UBS')
    .setDescription(
      'Cadastro de unidades e cultivares e acompanhamento de ordens de produção.',
    )
    .setVersion('1.0.0')
    .build();
  const documento = SwaggerModule.createDocument(app, configuracao);
  SwaggerModule.setup('api', app, documento);

  await app.listen(Number(process.env.PORT ?? 3000), '127.0.0.1');
}

iniciar().catch((erro: unknown) => {
  console.error('Falha ao iniciar a API.', erro);
  process.exitCode = 1;
});
