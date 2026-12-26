import type { PoseName } from './poses'

/** One entry in a section's timeline: which form the dots take, how it is shown, and when. */
export type SceneCue = {
  /** id of a form: a built-in one, or a project form declared on the page */
  form: string
  pose: PoseName
  /** where in the section the form holds still, 0 to 1. Between holds the dots travel. */
  hold: [number, number]
  /** optional range for how far the form opens during the hold */
  open?: [number, number]
}
/** A form made from screenshots that come out of the CMS. */
export type ScreenForm = { id: string; shape: 'layers' | 'skyline' | 'ring'; screens: string[] }

/** Attributes for a section that drives the stage. */
export const cues = (scenes: SceneCue[], span?: 'cross') => ({ 'data-scenes': JSON.stringify(scenes), ...(span ? { 'data-span': span } : {}) })
/** Attributes for <main>: the forms this page needs that are made from screenshots. */
export const formsOf = (forms: ScreenForm[]) => ({ 'data-forms': JSON.stringify(forms) })
