export default function VegMark({ veg }: { veg: boolean }) {
  const border = veg ? 'border-green-600' : 'border-red-600'
  const dot = veg ? 'bg-green-600' : 'bg-red-600'
  const label = veg ? 'Vegetarian' : 'Non-vegetarian'
  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border-2 ${border}`}
    >
      <span className={`h-2 w-2 rounded-full ${dot}`} />
    </span>
  )
}