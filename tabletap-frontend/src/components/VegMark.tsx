export default function VegMark({ veg }: { veg: boolean }) {
  const frame = veg
    ? 'border-emerald-600 bg-emerald-50/50'
    : 'border-red-600 bg-red-50/50'
  const dot = veg ? 'bg-emerald-600' : 'bg-red-600'
  const label = veg ? 'Vegetarian' : 'Non-vegetarian'

  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] ${frame}`}
    >
      <span className={`h-2 w-2 rounded-full ${dot}`} />
    </span>
  )
}