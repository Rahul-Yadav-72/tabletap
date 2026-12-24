import type { ReactNode } from 'react'

interface AlertProps {
  kind: 'error' | 'success'
  children: ReactNode
}

export default function Alert({ kind, children }: AlertProps) {
  const styles = kind === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`rounded-lg px-3 py-2 text-sm ${styles}`}
    >
      {children}
    </div>
  )
}