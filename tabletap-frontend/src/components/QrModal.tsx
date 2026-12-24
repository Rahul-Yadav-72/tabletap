import { useEffect, useState } from 'react'
import { ownerApi } from '../api/endpoints'
import type { TableItem } from '../types/restaurant'

interface QrModalProps {
  table: TableItem
  onClose: () => void
}

export default function QrModal({ table, onClose }: QrModalProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let objectUrl: string | null = null
    let cancelled = false

    ownerApi
      .fetchQrPng(table.id)
      .then((blob) => {
        if (cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setImageUrl(objectUrl)
      })
      .catch(() => {
        if (!cancelled) setError('Could not load the QR code')
      })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [table.id, table.qrUrl])

  const download = () => {
    if (!imageUrl) return
    const link = document.createElement('a')
    link.href = imageUrl
    link.download = `tabletap-${table.branchName}-${table.tableNumber}.png`.replace(/\s+/g, '-')
    link.click()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold text-slate-800">Table {table.tableNumber}</h2>
        <p className="mb-4 text-sm text-slate-500">{table.branchName}</p>

        <div className="mx-auto flex h-64 w-64 items-center justify-center rounded-lg border border-slate-200">
          {imageUrl && <img src={imageUrl} alt={`QR code for table ${table.tableNumber}`} className="h-full w-full" />}
          {!imageUrl && !error && <span className="text-sm text-slate-400">Loading...</span>}
          {error && <span className="px-4 text-sm text-red-600">{error}</span>}
        </div>

        <p className="mt-3 break-all text-xs text-slate-400">{table.qrUrl}</p>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            onClick={download}
            disabled={!imageUrl}
            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
          >
            Download PNG
          </button>
          <a
            href={table.qrUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Open link
          </a>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}