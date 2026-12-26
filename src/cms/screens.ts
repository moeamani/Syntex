import type { Project, Screen } from '@/payload-types'

export const screensOf = (list: Project['screens']): Screen[] => (list ?? []).filter((s): s is Screen => typeof s === 'object')
/** The address changes when the screen does, so browsers can keep it. */
export const dotsUrl = (s: Screen, plate = false) => `/dots/${s.id}?${plate ? 'plate&' : ''}v=${Date.parse(s.updatedAt).toString(36)}`
