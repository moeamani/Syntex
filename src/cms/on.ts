const { DATABASE_URL, PAYLOAD_SECRET, TURSO_AUTH_TOKEN, TURSO_DATABASE_URL, VERCEL } = process.env

/** A Turso database added from Vercel's Storage page sets the two TURSO_ variables by itself. */
export const DATABASE = TURSO_DATABASE_URL ?? DATABASE_URL ?? 'file:./data/syntex.db'
export const DATABASE_KEY = TURSO_AUTH_TOKEN

/**
 * The CMS needs a secret and a database that keeps what is saved. Without them the public site still runs
 * and the CMS stays closed. Vercel does not keep files between visits, so a database in a file does not count there.
 */
export const CMS = Boolean(PAYLOAD_SECRET || TURSO_AUTH_TOKEN) && !(VERCEL && DATABASE.startsWith('file:'))
