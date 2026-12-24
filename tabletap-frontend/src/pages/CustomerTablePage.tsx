import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { publicApi } from '../api/endpoints'
import { getErrorMessage } from '../api/errors'
import type { PublicTableInfo } from '../types/restaurant'

export default function CustomerTablePage() {
  const { token } = useParams<{ token: string }>()
  const [info, setInfo] = useState<PublicTableInfo | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) return
    publicApi
      .getTableInfo(token)
      .then(setInfo)
      .catch((err) => setError(getErrorMessage(err, 'This QR code is not valid')))
      .finally(() => setLoading(false))
  }, [token])

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-orange-50 to-white px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
        {loading && <p className="text-slate-500">Checking your table...</p>}

        {error && (
          <>
            <div className="text-5xl">😕</div>
            <h1 className="mt-3 text-xl font-bold text-slate-800">QR code not valid</h1>
            <p className="mt-2 text-sm text-slate-500">{error}</p>
            <p className="mt-4 text-sm text-slate-500">Please ask the staff for help.</p>
          </>
        )}

        {info && (
          <>
            <div className="text-5xl">🍽️</div>
            <p className="mt-3 text-sm uppercase tracking-wide text-slate-400">Welcome to</p>
            <h1 className="text-2xl font-bold text-slate-800">{info.restaurantName}</h1>
            <p className="text-slate-500">{info.branchName}</p>
            <div className="mt-6 inline-block rounded-xl bg-orange-500 px-6 py-3 text-lg font-bold text-white">
              Table {info.tableNumber}
            </div>
            <p className="mt-6 text-sm text-slate-500">
              Menu and ordering are coming soon. Your table is ready.
            </p>
          </>
        )}
      </div>
    </div>
  )
}