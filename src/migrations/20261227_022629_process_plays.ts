import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`site_locales\` DROP COLUMN \`process_pause\`;`)
  await db.run(sql`ALTER TABLE \`site_locales\` DROP COLUMN \`process_play\`;`)
  await db.run(sql`ALTER TABLE \`_site_v_locales\` DROP COLUMN \`version_process_pause\`;`)
  await db.run(sql`ALTER TABLE \`_site_v_locales\` DROP COLUMN \`version_process_play\`;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`site_locales\` ADD \`process_pause\` text;`)
  await db.run(sql`ALTER TABLE \`site_locales\` ADD \`process_play\` text;`)
  await db.run(sql`ALTER TABLE \`_site_v_locales\` ADD \`version_process_pause\` text;`)
  await db.run(sql`ALTER TABLE \`_site_v_locales\` ADD \`version_process_play\` text;`)
}
