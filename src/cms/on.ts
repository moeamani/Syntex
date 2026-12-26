export const DATABASE = process.env.DATABASE_URL ?? 'file:./data/syntex.db'

/**
 * The CMS needs a secret and a database that keeps what is saved. Without them the public site still runs
 * and the CMS stays closed. Vercel does not keep files between visits, so a database in a file does not count there.
 */
export const CMS = Boolean(process.env.PAYLOAD_SECRET) && !(process.env.VERCEL && DATABASE.startsWith('file:'))
