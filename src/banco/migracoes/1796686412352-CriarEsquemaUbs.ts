import { MigrationInterface, QueryRunner } from 'typeorm';

export class CriarEsquemaUbs1796686412352 implements MigrationInterface {
  name = 'CriarEsquemaUbs1796686412352';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "cultivares" (
                "id" SERIAL NOT NULL,
                "codigo" character varying(30) NOT NULL,
                "nome" character varying(120) NOT NULL,
                "especie" character varying(100) NOT NULL,
                CONSTRAINT "uq_cultivares_codigo" UNIQUE ("codigo"),
                CONSTRAINT "PK_b24b25fd6187fe40f87dfa31d74" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "unidades" (
                "id" SERIAL NOT NULL,
                "codigo" character varying(30) NOT NULL,
                "nome" character varying(120) NOT NULL,
                "municipio" character varying(100) NOT NULL,
                "uf" character varying(2) NOT NULL,
                "capacidade_kg" integer NOT NULL,
                CONSTRAINT "uq_unidades_codigo" UNIQUE ("codigo"),
                CONSTRAINT "ck_unidades_capacidade_positiva" CHECK ("capacidade_kg" > 0),
                CONSTRAINT "PK_3e728a664b48bbd90a355065233" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."status_ordem" AS ENUM(
                'PLANEJADA',
                'EM_BENEFICIAMENTO',
                'CONCLUIDA',
                'CANCELADA'
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "ordens_producao" (
                "id" SERIAL NOT NULL,
                "codigo" character varying(30) NOT NULL,
                "unidade_id" integer NOT NULL,
                "cultivar_id" integer NOT NULL,
                "quantidade_prevista_kg" integer NOT NULL,
                "status" "public"."status_ordem" NOT NULL DEFAULT 'PLANEJADA',
                "criada_em" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "atualizada_em" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "uq_ordens_codigo" UNIQUE ("codigo"),
                CONSTRAINT "ck_ordens_quantidade_positiva" CHECK ("quantidade_prevista_kg" > 0),
                CONSTRAINT "PK_13b02d2a6a4befe7eb44a14dd62" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "ix_ordens_cultivar" ON "ordens_producao" ("cultivar_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "ix_ordens_unidade" ON "ordens_producao" ("unidade_id")
        `);
    await queryRunner.query(`
            ALTER TABLE "ordens_producao"
            ADD CONSTRAINT "fk_ordens_unidade" FOREIGN KEY ("unidade_id") REFERENCES "unidades"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "ordens_producao"
            ADD CONSTRAINT "fk_ordens_cultivar" FOREIGN KEY ("cultivar_id") REFERENCES "cultivares"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "ordens_producao" DROP CONSTRAINT "fk_ordens_cultivar"
        `);
    await queryRunner.query(`
            ALTER TABLE "ordens_producao" DROP CONSTRAINT "fk_ordens_unidade"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."ix_ordens_unidade"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."ix_ordens_cultivar"
        `);
    await queryRunner.query(`
            DROP TABLE "ordens_producao"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."status_ordem"
        `);
    await queryRunner.query(`
            DROP TABLE "unidades"
        `);
    await queryRunner.query(`
            DROP TABLE "cultivares"
        `);
  }
}
