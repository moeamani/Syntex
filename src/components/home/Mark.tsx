import { type MarkName, MARKS, STROKE } from '@/content/marks'

export function Mark({ name }: { name: MarkName }) {
  return (
    <svg viewBox="170 170 660 660" fill="none" aria-hidden="true">
      {MARKS[name].map((s) => (s.fill ? <path key={s.d} d={s.d} fill={s.c} /> : <path key={s.d} d={s.d} stroke={s.c} strokeWidth={STROKE} />))}
    </svg>
  )
}
