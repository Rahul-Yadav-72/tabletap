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

  const isSuccess = result.startsWith('✅')
  const isError = result.startsWith('⛔') || result === 'Unexpected error'

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-slate-900 px-6 py-7 text-white shadow-sm sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-orange-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-orange-600/15 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-orange-200 backdrop-blur-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
              {roleLabel[user.role]} Workspace
            </span>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome, {user.fullName} 👋
            </h1>
            <p className="text-sm text-slate-300">
              You are signed in as {roleLabel[user.role]}.
            </p>
          </div>
        </div>
      </div>

      {/* Account Details */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Your account
          </h2>
          <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700 ring-1 ring-orange-100">
            {user.role}
          </span>
        </div>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Name
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {user.fullName}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Email
            </dt>
            <dd className="mt-1 truncate text-sm font-semibold text-slate-900">
              {user.email}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Role
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {roleLabel[user.role]}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Restaurant ID
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {user.restaurantId ?? 'Not assigned yet'}
            </dd>
          </div>
        </dl>
      </section>

      {/* Role-based Access Check */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              Role-based access check
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Calls <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-700">/api/admin/ping</code> which only SUPER_ADMIN may use. Other roles should get 403.
            </p>
          </div>

          <button
            onClick={callAdminApi}
            className="shrink-0 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-500/20 transition-all hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/20"
          >
            Call admin-only API
          </button>
        </div>

        {result && (
          <div
            className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${
              isSuccess
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : isError
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            {result}
          </div>
        )}
      </section>

      {/* Coming Next */}
      {upcoming.length > 0 && (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-5 sm:p-6">
          <h2 className="mb-3 text-base font-bold tracking-tight text-slate-900">
            Coming next for your role
          </h2>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {upcoming.map((item) => (
              <li
                key={item.label}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-xs"
              >
                <span>{item.label}</span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  {item.soon}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}