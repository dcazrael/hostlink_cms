import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "landing_sections_blocks_pricing_discount_tiers" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "min_listings" numeric,
    "discount_percent" numeric
  );

  CREATE TABLE "_landing_sections_v_blocks_pricing_discount_tiers" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "min_listings" numeric,
    "discount_percent" numeric,
    "_uuid" varchar
  );

  CREATE TABLE "pages_blocks_pricing_discount_tiers" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "min_listings" numeric,
    "discount_percent" numeric
  );

  CREATE TABLE "_pages_v_blocks_pricing_discount_tiers" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "min_listings" numeric,
    "discount_percent" numeric,
    "_uuid" varchar
  );

  ALTER TABLE "landing_sections_blocks_pricing_plans" ADD COLUMN "custom_plan" boolean DEFAULT false;
  ALTER TABLE "landing_sections_blocks_pricing" ADD COLUMN "custom_from" numeric DEFAULT 100;
  ALTER TABLE "_landing_sections_v_blocks_pricing_plans" ADD COLUMN "custom_plan" boolean DEFAULT false;
  ALTER TABLE "_landing_sections_v_blocks_pricing" ADD COLUMN "custom_from" numeric DEFAULT 100;
  ALTER TABLE "pages_blocks_pricing_plans" ADD COLUMN "custom_plan" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_pricing" ADD COLUMN "custom_from" numeric DEFAULT 100;
  ALTER TABLE "_pages_v_blocks_pricing_plans" ADD COLUMN "custom_plan" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_pricing" ADD COLUMN "custom_from" numeric DEFAULT 100;
  ALTER TABLE "landing_sections_blocks_pricing_discount_tiers" ADD CONSTRAINT "landing_sections_blocks_pricing_discount_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing_sections_blocks_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_landing_sections_v_blocks_pricing_discount_tiers" ADD CONSTRAINT "_landing_sections_v_blocks_pricing_discount_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_landing_sections_v_blocks_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pricing_discount_tiers" ADD CONSTRAINT "pages_blocks_pricing_discount_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pricing_discount_tiers" ADD CONSTRAINT "_pages_v_blocks_pricing_discount_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_pricing"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "landing_sections_blocks_pricing_discount_tiers_order_idx" ON "landing_sections_blocks_pricing_discount_tiers" USING btree ("_order");
  CREATE INDEX "landing_sections_blocks_pricing_discount_tiers_parent_id_idx" ON "landing_sections_blocks_pricing_discount_tiers" USING btree ("_parent_id");
  CREATE INDEX "landing_sections_blocks_pricing_discount_tiers_locale_idx" ON "landing_sections_blocks_pricing_discount_tiers" USING btree ("_locale");
  CREATE INDEX "_landing_sections_v_blocks_pricing_discount_tiers_order_idx" ON "_landing_sections_v_blocks_pricing_discount_tiers" USING btree ("_order");
  CREATE INDEX "_landing_sections_v_blocks_pricing_discount_tiers_parent_id_idx" ON "_landing_sections_v_blocks_pricing_discount_tiers" USING btree ("_parent_id");
  CREATE INDEX "_landing_sections_v_blocks_pricing_discount_tiers_locale_idx" ON "_landing_sections_v_blocks_pricing_discount_tiers" USING btree ("_locale");
  CREATE INDEX "pages_blocks_pricing_discount_tiers_order_idx" ON "pages_blocks_pricing_discount_tiers" USING btree ("_order");
  CREATE INDEX "pages_blocks_pricing_discount_tiers_parent_id_idx" ON "pages_blocks_pricing_discount_tiers" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pricing_discount_tiers_order_idx" ON "_pages_v_blocks_pricing_discount_tiers" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pricing_discount_tiers_parent_id_idx" ON "_pages_v_blocks_pricing_discount_tiers" USING btree ("_parent_id");

  -- Seed both published blocks and draft versions once. Editors can then remove any or all tiers.
  INSERT INTO "pages_blocks_pricing_discount_tiers"
    ("_parent_id", "_order", "id", min_listings, discount_percent)
  SELECT p.id, t.pos, left(md5(p.id || ':tier:' || t.pos), 24), t.minimum, t.discount
  FROM "pages_blocks_pricing" p
  CROSS JOIN (VALUES (1, 10, 5), (2, 30, 7), (3, 50, 8), (4, 60, 9)) AS t(pos, minimum, discount);

  INSERT INTO "landing_sections_blocks_pricing_discount_tiers"
    ("_parent_id", _locale, "_order", "id", min_listings, discount_percent)
  SELECT p.id, p._locale, t.pos, left(md5(p.id || ':tier:' || t.pos), 24), t.minimum, t.discount
  FROM "landing_sections_blocks_pricing" p
  CROSS JOIN (VALUES (1, 10, 5), (2, 30, 7), (3, 50, 8), (4, 60, 9)) AS t(pos, minimum, discount);

  INSERT INTO "_pages_v_blocks_pricing_discount_tiers"
    ("_parent_id", "_order", "_uuid", min_listings, discount_percent)
  SELECT p.id, t.pos, left(md5(COALESCE(p._uuid, p.id::text) || ':tier:' || t.pos), 24), t.minimum, t.discount
  FROM "_pages_v_blocks_pricing" p
  CROSS JOIN (VALUES (1, 10, 5), (2, 30, 7), (3, 50, 8), (4, 60, 9)) AS t(pos, minimum, discount);

  INSERT INTO "_landing_sections_v_blocks_pricing_discount_tiers"
    ("_parent_id", _locale, "_order", "_uuid", min_listings, discount_percent)
  SELECT p.id, p._locale, t.pos, left(md5(COALESCE(p._uuid, p.id::text) || ':tier:' || t.pos), 24), t.minimum, t.discount
  FROM "_landing_sections_v_blocks_pricing" p
  CROSS JOIN (VALUES (1, 10, 5), (2, 30, 7), (3, 50, 8), (4, 60, 9)) AS t(pos, minimum, discount);
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE "landing_sections_blocks_pricing_discount_tiers" CASCADE;
  DROP TABLE "_landing_sections_v_blocks_pricing_discount_tiers" CASCADE;
  DROP TABLE "pages_blocks_pricing_discount_tiers" CASCADE;
  DROP TABLE "_pages_v_blocks_pricing_discount_tiers" CASCADE;
  ALTER TABLE "landing_sections_blocks_pricing_plans" DROP COLUMN "custom_plan";
  ALTER TABLE "landing_sections_blocks_pricing" DROP COLUMN "custom_from";
  ALTER TABLE "_landing_sections_v_blocks_pricing_plans" DROP COLUMN "custom_plan";
  ALTER TABLE "_landing_sections_v_blocks_pricing" DROP COLUMN "custom_from";
  ALTER TABLE "pages_blocks_pricing_plans" DROP COLUMN "custom_plan";
  ALTER TABLE "pages_blocks_pricing" DROP COLUMN "custom_from";
  ALTER TABLE "_pages_v_blocks_pricing_plans" DROP COLUMN "custom_plan";
  ALTER TABLE "_pages_v_blocks_pricing" DROP COLUMN "custom_from";`)
}
