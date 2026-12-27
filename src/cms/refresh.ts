import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/** Pages are static. When an editor saves something, they are rebuilt on the next visit. */
async function refresh(skip: unknown) {
  if (skip) return
  const { revalidatePath } = await import('next/cache')
  revalidatePath('/', 'layout')
}

export const refreshAfterChange: CollectionAfterChangeHook = async ({ doc, context }) => {
  await refresh(context.outsideNext)
  return doc
}
export const refreshAfterDelete: CollectionAfterDeleteHook = async ({ doc, context }) => {
  await refresh(context.outsideNext)
  return doc
}
export const refreshSite: GlobalAfterChangeHook = async ({ doc, context }) => {
  await refresh(context.outsideNext)
  return doc
}
