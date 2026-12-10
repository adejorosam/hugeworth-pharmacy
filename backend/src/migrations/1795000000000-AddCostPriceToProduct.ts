import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCostPriceToProduct1795000000000 implements MigrationInterface {
    name = 'AddCostPriceToProduct1795000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product" ADD "costPrice" numeric(12,2)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "costPrice"`);
    }
}
