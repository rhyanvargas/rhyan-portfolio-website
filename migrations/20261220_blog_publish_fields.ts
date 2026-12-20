import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-vercel-postgres'

type ExistsRow = { exists: boolean }

function asRows<T>(result: unknown): T[] {
  if (Array.isArray(result)) return result as T[]
  if (result && typeof result === 'object' && 'rows' in result) {
    const rows = (result as { rows: unknown }).rows
    if (Array.isArray(rows)) return rows as T[]
  }
  return []
}

async function tableExists(
  db: MigrateUpArgs['db'],
  table: string,
): Promise<boolean> {
  const result = await db.execute(sql`
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = ${table}
    ) AS "exists"
  `)
  return Boolean(asRows<ExistsRow>(result)[0]?.exists)
}

async function columnExists(
  db: MigrateUpArgs['db'],
  table: string,
  column: string,
): Promise<boolean> {
  const result = await db.execute(sql`
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = ${table}
        AND column_name = ${column}
    ) AS "exists"
  `)
  return Boolean(asRows<ExistsRow>(result)[0]?.exists)
}

/**
 * Media uploads, Posts publish fields, and Payload SEO plugin `meta` columns.
 * Idempotent so a retried preview migrate can finish after a partial apply.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "media" (
      "id" serial PRIMARY KEY NOT NULL,
      "alt" varchar NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "url" varchar,
      "thumbnail_u_r_l" varchar,
      "filename" varchar,
      "mime_type" varchar,
      "filesize" numeric,
      "width" numeric,
      "height" numeric,
      "focal_x" numeric,
      "focal_y" numeric
    )
  `)
  await db.execute(
    sql`CREATE UNIQUE INDEX IF NOT EXISTS "media_filename_idx" ON "media" USING btree ("filename")`,
  )
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS "media_updated_at_idx" ON "media" USING btree ("updated_at")`,
  )
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS "media_created_at_idx" ON "media" USING btree ("created_at")`,
  )

  if (!(await columnExists(db, 'posts', 'excerpt'))) {
    await db.execute(sql`ALTER TABLE "posts" ADD COLUMN "excerpt" varchar`)
  }
  if (!(await columnExists(db, 'posts', 'published_at'))) {
    await db.execute(
      sql`ALTER TABLE "posts" ADD COLUMN "published_at" timestamp(3) with time zone`,
    )
  }
  if (!(await columnExists(db, 'posts', 'agent_summary'))) {
    await db.execute(sql`ALTER TABLE "posts" ADD COLUMN "agent_summary" varchar`)
  }
  if (!(await columnExists(db, 'posts', 'featured_image_id'))) {
    await db.execute(sql`ALTER TABLE "posts" ADD COLUMN "featured_image_id" integer`)
  }
  if (!(await columnExists(db, 'posts', 'meta_title'))) {
    await db.execute(sql`ALTER TABLE "posts" ADD COLUMN "meta_title" varchar`)
  }
  if (!(await columnExists(db, 'posts', 'meta_description'))) {
    await db.execute(sql`ALTER TABLE "posts" ADD COLUMN "meta_description" varchar`)
  }
  if (!(await columnExists(db, 'posts', 'meta_image_id'))) {
    await db.execute(sql`ALTER TABLE "posts" ADD COLUMN "meta_image_id" integer`)
  }

  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "posts"
        ADD CONSTRAINT "posts_featured_image_id_media_id_fk"
        FOREIGN KEY ("featured_image_id") REFERENCES "public"."media"("id")
        ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$
  `)
  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "posts"
        ADD CONSTRAINT "posts_meta_image_id_media_id_fk"
        FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id")
        ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$
  `)
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS "posts_featured_image_idx" ON "posts" USING btree ("featured_image_id")`,
  )
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS "posts_meta_meta_image_idx" ON "posts" USING btree ("meta_image_id")`,
  )

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "posts_texts" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer NOT NULL,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "text" varchar
    )
  `)
  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "posts_texts"
        ADD CONSTRAINT "posts_texts_parent_fk"
        FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id")
        ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$
  `)
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS "posts_texts_order_parent" ON "posts_texts" USING btree ("order", "parent_id")`,
  )

  if (!(await columnExists(db, '_posts_v', 'version_excerpt'))) {
    await db.execute(sql`ALTER TABLE "_posts_v" ADD COLUMN "version_excerpt" varchar`)
  }
  if (!(await columnExists(db, '_posts_v', 'version_published_at'))) {
    await db.execute(
      sql`ALTER TABLE "_posts_v" ADD COLUMN "version_published_at" timestamp(3) with time zone`,
    )
  }
  if (!(await columnExists(db, '_posts_v', 'version_agent_summary'))) {
    await db.execute(
      sql`ALTER TABLE "_posts_v" ADD COLUMN "version_agent_summary" varchar`,
    )
  }
  if (!(await columnExists(db, '_posts_v', 'version_featured_image_id'))) {
    await db.execute(
      sql`ALTER TABLE "_posts_v" ADD COLUMN "version_featured_image_id" integer`,
    )
  }
  if (!(await columnExists(db, '_posts_v', 'version_meta_title'))) {
    await db.execute(sql`ALTER TABLE "_posts_v" ADD COLUMN "version_meta_title" varchar`)
  }
  if (!(await columnExists(db, '_posts_v', 'version_meta_description'))) {
    await db.execute(
      sql`ALTER TABLE "_posts_v" ADD COLUMN "version_meta_description" varchar`,
    )
  }
  if (!(await columnExists(db, '_posts_v', 'version_meta_image_id'))) {
    await db.execute(
      sql`ALTER TABLE "_posts_v" ADD COLUMN "version_meta_image_id" integer`,
    )
  }

  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "_posts_v"
        ADD CONSTRAINT "_posts_v_version_featured_image_id_media_id_fk"
        FOREIGN KEY ("version_featured_image_id") REFERENCES "public"."media"("id")
        ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$
  `)
  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "_posts_v"
        ADD CONSTRAINT "_posts_v_version_meta_image_id_media_id_fk"
        FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id")
        ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$
  `)
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS "_posts_v_version_version_featured_image_idx" ON "_posts_v" USING btree ("version_featured_image_id")`,
  )
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS "_posts_v_version_meta_version_meta_image_idx" ON "_posts_v" USING btree ("version_meta_image_id")`,
  )

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "_posts_v_texts" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer NOT NULL,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "text" varchar
    )
  `)
  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "_posts_v_texts"
        ADD CONSTRAINT "_posts_v_texts_parent_fk"
        FOREIGN KEY ("parent_id") REFERENCES "public"."_posts_v"("id")
        ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$
  `)
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS "_posts_v_texts_order_parent" ON "_posts_v_texts" USING btree ("order", "parent_id")`,
  )

  if (!(await columnExists(db, 'payload_locked_documents_rels', 'media_id'))) {
    await db.execute(
      sql`ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "media_id" integer`,
    )
    await db.execute(sql`
      ALTER TABLE "payload_locked_documents_rels"
        ADD CONSTRAINT "payload_locked_documents_rels_media_fk"
        FOREIGN KEY ("media_id") REFERENCES "public"."media"("id")
        ON DELETE cascade ON UPDATE no action
    `)
    await db.execute(
      sql`CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id")`,
    )
  }

  await db.execute(sql`
    UPDATE "posts"
    SET "published_at" = COALESCE("published_at", "created_at")
    WHERE "_status" = 'published' AND "published_at" IS NULL
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(
    sql`ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_media_fk"`,
  )
  await db.execute(
    sql`DROP INDEX IF EXISTS "payload_locked_documents_rels_media_id_idx"`,
  )
  if (await columnExists(db, 'payload_locked_documents_rels', 'media_id')) {
    await db.execute(
      sql`ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "media_id"`,
    )
  }

  await db.execute(sql`DROP TABLE IF EXISTS "_posts_v_texts" CASCADE`)
  await db.execute(sql`DROP TABLE IF EXISTS "posts_texts" CASCADE`)

  await db.execute(
    sql`ALTER TABLE "_posts_v" DROP CONSTRAINT IF EXISTS "_posts_v_version_featured_image_id_media_id_fk"`,
  )
  await db.execute(
    sql`ALTER TABLE "_posts_v" DROP CONSTRAINT IF EXISTS "_posts_v_version_meta_image_id_media_id_fk"`,
  )
  await db.execute(
    sql`DROP INDEX IF EXISTS "_posts_v_version_version_featured_image_idx"`,
  )
  await db.execute(
    sql`DROP INDEX IF EXISTS "_posts_v_version_meta_version_meta_image_idx"`,
  )

  if (await tableExists(db, '_posts_v')) {
    await db.execute(sql`ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_excerpt"`)
    await db.execute(
      sql`ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_published_at"`,
    )
    await db.execute(
      sql`ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_agent_summary"`,
    )
    await db.execute(
      sql`ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_featured_image_id"`,
    )
    await db.execute(
      sql`ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_meta_title"`,
    )
    await db.execute(
      sql`ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_meta_description"`,
    )
    await db.execute(
      sql`ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_meta_image_id"`,
    )
  }

  await db.execute(
    sql`ALTER TABLE "posts" DROP CONSTRAINT IF EXISTS "posts_featured_image_id_media_id_fk"`,
  )
  await db.execute(
    sql`ALTER TABLE "posts" DROP CONSTRAINT IF EXISTS "posts_meta_image_id_media_id_fk"`,
  )
  await db.execute(sql`DROP INDEX IF EXISTS "posts_featured_image_idx"`)
  await db.execute(sql`DROP INDEX IF EXISTS "posts_meta_meta_image_idx"`)

  if (await tableExists(db, 'posts')) {
    await db.execute(sql`ALTER TABLE "posts" DROP COLUMN IF EXISTS "excerpt"`)
    await db.execute(sql`ALTER TABLE "posts" DROP COLUMN IF EXISTS "published_at"`)
    await db.execute(sql`ALTER TABLE "posts" DROP COLUMN IF EXISTS "agent_summary"`)
    await db.execute(sql`ALTER TABLE "posts" DROP COLUMN IF EXISTS "featured_image_id"`)
    await db.execute(sql`ALTER TABLE "posts" DROP COLUMN IF EXISTS "meta_title"`)
    await db.execute(sql`ALTER TABLE "posts" DROP COLUMN IF EXISTS "meta_description"`)
    await db.execute(sql`ALTER TABLE "posts" DROP COLUMN IF EXISTS "meta_image_id"`)
  }

  await db.execute(sql`DROP TABLE IF EXISTS "media" CASCADE`)
}
