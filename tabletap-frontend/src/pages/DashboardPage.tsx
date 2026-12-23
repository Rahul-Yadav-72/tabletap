import { useState } from 'react'
import { isAxiosError } from 'axios'
import { api } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { navByRole, roleLabel } from '../config/navigation'
import type { ApiResponse } from '../types/auth'

export default function DashboardPage() {
  const { user } = useAuth()
  const [result, setResult] = useState('')

  if (!user) return null
  const upcoming = navByRole[user.role].filter((item) => item.soon)

  const callAdminApi = async () => {
    setResult('Calling /api/admin/ping ...')
    try {
      const res = await api.get<ApiResponse<string>>('/api/admin/ping')
      setResult(`✅ 200 OK: ${res.data.data}`)
    } catch (err) {
      if (isAxiosError(err)) {
        setResult(`⛔ ${err.response?.status ?? 'No response'}: the backend refused this request`)
      } else {
        setResult('Unexpected error')
      }
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Welcome, {user.fullName} 👋</h1>
        <p className="text-slate-500">You are signed in as {roleLabel[user.role]}.</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-semibold text-slate-800">Your account</h2>
        <dl className="grid grid-cols-2 gap-y-2 text-sm">
          <dt className="text-slate-500">Name</dt>
          <dd>{user.fullName}</dd>
          <dt className="text-slate-500">Email</dt>
          <dd>{user.email}</dd>
          <dt className="text-slate-500">Role</dt>
          <dd>{user.role}</dd>
          <dt className="text-slate-500">Restaurant</dt>
          <dd>{user.restaurantId ?? 'Not assigned yet'}</dd>
        </dl>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-1 font-semibold text-slate-800">Role-based access check</h2>
        <p className="mb-3 text-sm text-slate-500">
          This calls an API that only SUPER_ADMIN may use. Other roles should get 403.
        </p>
        <button
          onClick={callAdminApi}
          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Call admin-only API
        </button>
        {result && <p className="mt-3 text-sm text-slate-700">{result}</p>}
      </section>

      {upcoming.length > 0 && (
        <section className="rounded-xl border border-dashed border-slate-300 bg-white p-5">
          <h2 className="mb-2 font-semibold text-slate-800">Coming next for your role</h2>
          <ul className="space-y-1 text-sm text-slate-600">
            {upcoming.map((item) => (
              <li key={item.label}>
                {item.label} <span className="text-slate-400">({item.soon})</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}