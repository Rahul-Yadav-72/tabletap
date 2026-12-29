import type { ReactNode } from 'react'

interface AlertProps {
  kind: 'error' | 'success'
  children: ReactNode
}

export default function Alert({ kind, children }: AlertProps) {
  const isError = kind === 'error'
  const styles = isError
    ? 'border-red-200/80 bg-red-50 text-red-700'
    : 'border-emerald-200/80 bg-emerald-50 text-emerald-800'

  const iconStyles = isError
    ? 'bg-red-100 text-red-600'
    : 'bg-emerald-100 text-emerald-700'

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium ${styles}`}
    >
      <span
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${iconStyles}`}
        aria-hidden="true"
      >
        {isError ? '!' : '✓'}
      </span>
      <div className="min-w-0 flex-1 leading-snug">{children}</div>
    </div>
  )
}