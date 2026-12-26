export function Ticks({ n }: { n: number }) {
  return (
    <div className="ticks" data-ticks aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  )
}
