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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-sm rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <div className="mb-5">
          <span className="inline-flex items-center rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700 ring-1 ring-orange-100">
            QR Code
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-slate-900">
            Table {table.tableNumber}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">{table.branchName}</p>
        </div>

        <div className="mx-auto flex h-64 w-64 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs">
          {imageUrl && (
            <img
              src={imageUrl}
              alt={`QR code for table ${table.tableNumber}`}
              className="h-full w-full rounded-lg object-contain"
            />
          )}
          {!imageUrl && !error && (
            <div className="flex flex-col items-center gap-2.5">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
              <span className="text-xs font-medium text-slate-500">
                Loading QR...
              </span>
            </div>
          )}
          {error && (
            <span className="px-4 text-sm font-medium text-red-600">{error}</span>
          )}
        </div>

        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
          <p className="break-all text-[11px] font-medium text-slate-500">
            {table.qrUrl}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            onClick={download}
            disabled={!imageUrl}
            className="col-span-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-500/20 transition-all hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Download PNG
          </button>
          <a
            href={table.qrUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-xs transition-all hover:bg-slate-50"
          >
            Open link
          </a>
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-xs transition-all hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}