type Tree = { [key: string]: string | Tree }

/** The shape of the starting text, with every value that was saved in the CMS put in its place. A text saved empty stays empty. */
export function fill<T extends Tree>(start: T, saved: unknown): T {
  const from = (saved ?? {}) as Record<string, unknown>
  return Object.fromEntries(
    Object.entries(start).map(([key, value]) => {
      const own = from[key]
      if (typeof value !== 'string') return [key, fill(value, own)]
      return [key, typeof own === 'string' ? own : value]
    }),
  ) as T
}

/** Every key of the text, as "hero.line1". */
export const keysOf = (tree: Tree, at = ''): string[] => Object.entries(tree).flatMap(([k, v]) => (typeof v === 'string' ? [at + k] : keysOf(v, `${at}${k}.`)))
