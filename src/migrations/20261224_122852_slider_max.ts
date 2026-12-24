import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "landing_sections_blocks_pricing" ADD COLUMN "slider_max" numeric DEFAULT 50;
  ALTER TABLE "_landing_sections_v_blocks_pricing" ADD COLUMN "slider_max" numeric DEFAULT 50;
  ALTER TABLE "pages_blocks_pricing" ADD COLUMN "slider_max" numeric DEFAULT 50;
  ALTER TABLE "_pages_v_blocks_pricing" ADD COLUMN "slider_max" numeric DEFAULT 50;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "landing_sections_blocks_pricing" DROP COLUMN "slider_max";
  ALTER TABLE "_landing_sections_v_blocks_pricing" DROP COLUMN "slider_max";
  ALTER TABLE "pages_blocks_pricing" DROP COLUMN "slider_max";
  ALTER TABLE "_pages_v_blocks_pricing" DROP COLUMN "slider_max";`)
}
