import { type MarkName, MARKS, STROKE } from '@/content/marks'

export function Mark({ name }: { name: MarkName }) {
  return (
    <svg viewBox="170 170 660 660" fill="none" aria-hidden="true" data-name={name}>
      {MARKS[name].map((s) => (
        <path key={s.d} d={s.d} stroke={s.c} strokeWidth={STROKE} />
      ))}
    </svg>
  )
}
