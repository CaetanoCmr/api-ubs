import banco from './banco/data-source';
import { Cultivar } from './cultivares/cultivar.entity';
import { OrdemProducao } from './ordens-producao/ordem-producao.entity';
import { StatusOrdem } from './ordens-producao/status-ordem';
import { Unidade } from './unidades/unidade.entity';

async function executarSeed(): Promise<void> {
  await banco.initialize();

  try {
    await banco.transaction(async (manager) => {
      const unidades = manager.getRepository(Unidade);
      const cultivares = manager.getRepository(Cultivar);
      const ordens = manager.getRepository(OrdemProducao);

      // Os códigos identificam os exemplos ao repetir o seed e preservam edições já feitas.
      await unidades
        .createQueryBuilder()
        .insert()
        .values([
          {
            codigo: 'UBS-VALE',
            nome: 'UBS Vale Verde',
            municipio: 'Sorriso',
            uf: 'MT',
            capacidadeKg: 120000,
          },
          {
            codigo: 'UBS-CERRADO',
            nome: 'UBS Cerrado',
            municipio: 'Rondonópolis',
            uf: 'MT',
            capacidadeKg: 95000,
          },
        ])
        .orIgnore()
        .updateEntity(false)
        .execute();
      await cultivares
        .createQueryBuilder()
        .insert()
        .values([
          { codigo: 'CV-SOJA', nome: 'Soja Horizonte', especie: 'Glycine max' },
          { codigo: 'CV-MILHO', nome: 'Milho Araguaia', especie: 'Zea mays' },
        ])
        .orIgnore()
        .updateEntity(false)
        .execute();

      const vale = await unidades.findOneByOrFail({ codigo: 'UBS-VALE' });
      const cerrado = await unidades.findOneByOrFail({ codigo: 'UBS-CERRADO' });
      const soja = await cultivares.findOneByOrFail({ codigo: 'CV-SOJA' });
      const milho = await cultivares.findOneByOrFail({ codigo: 'CV-MILHO' });

      await ordens
        .createQueryBuilder()
        .insert()
        .values([
          {
            codigo: 'OP-DEMO-01',
            unidadeId: vale.id,
            cultivarId: soja.id,
            quantidadePrevistaKg: 18000,
            status: StatusOrdem.PLANEJADA,
          },
          {
            codigo: 'OP-DEMO-02',
            unidadeId: cerrado.id,
            cultivarId: milho.id,
            quantidadePrevistaKg: 12000,
            status: StatusOrdem.EM_BENEFICIAMENTO,
          },
          {
            codigo: 'OP-DEMO-03',
            unidadeId: vale.id,
            cultivarId: milho.id,
            quantidadePrevistaKg: 8000,
            status: StatusOrdem.CONCLUIDA,
          },
        ])
        .orIgnore()
        .updateEntity(false)
        .execute();
    });

    console.log(
      'Seed concluído para unidades, cultivares e ordens de produção.',
    );
  } finally {
    await banco.destroy();
  }
}

executarSeed().catch((erro: unknown) => {
  console.error('Falha ao executar o seed.', erro);
  process.exitCode = 1;
});
