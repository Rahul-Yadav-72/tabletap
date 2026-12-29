import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { useAuth } from '../auth/useAuth'
import { roleHome } from '../config/navigation'

const demoUsers = [
  { label: 'Super Admin', email: 'admin@tabletap.com' },
  { label: 'Owner', email: 'owner@demo.com' },
  { label: 'Owner 2', email: 'owner2@demo.com' },
  { label: 'Kitchen', email: 'kitchen@demo.com' },
  { label: 'Waiter', email: 'waiter@demo.com' },
  { label: 'Cashier', email: 'cashier@demo.com' },
  { label: 'Customer', email: 'customer@demo.com' },
]

const demoPassword: string = import.meta.env.VITE_DEMO_PASSWORD ?? ''

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to={roleHome[user.role]} replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const loggedIn = await login(email.trim(), password)
      navigate(roleHome[loggedIn.role], { replace: true })
    } catch (err) {
      if (isAxiosError<{ message?: string }>(err)) {
        setError(
          err.response?.data?.message ??
            'Cannot reach the server. Is the backend running?',
        )
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail)
    setPassword(demoPassword)
    setError('')
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Left Branding Panel (Desktop only) */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-orange-600/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-lg font-bold text-white shadow-lg shadow-orange-500/30">
            T
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight">TableTap</div>
            <div className="text-xs text-slate-400">Scan. Order. Enjoy.</div>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h2 className="text-3xl font-bold leading-tight tracking-tight">
            One platform to run your entire restaurant.
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Multi-tenant QR ordering, live menu management, and role-based
            dashboards for owners, kitchen staff, waiters, and cashiers.
          </p>

          <div className="space-y-3 pt-2 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500/20 text-xs font-bold text-orange-400">
                1
              </span>
              <span>Customers scan table QR — no app install needed</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500/20 text-xs font-bold text-orange-400">
                2
              </span>
              <span>Instant menu updates &amp; strict tenant isolation</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500/20 text-xs font-bold text-orange-400">
                3
              </span>
              <span>Built for fast kitchen, waiter &amp; cashier workflows</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-500">
          TableTap SaaS Workspace
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-lg font-bold text-white shadow-sm shadow-orange-500/20">
              T
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight text-slate-900">
                TableTap
              </div>
              <div className="text-xs text-slate-500">Scan. Order. Enjoy.</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Sign in to your account
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Enter your credentials or pick a demo role below.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                  placeholder="you@restaurant.com"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200/80 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-500/20 transition-all hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Demo accounts (click to fill)
              </p>

              <div className="flex flex-wrap justify-center gap-2">
                {demoUsers.map((d) => {
                  const selected = email === d.email
                  return (
                    <button
                      key={d.email}
                      type="button"
                      onClick={() => fillDemo(d.email)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                        selected
                          ? 'border-orange-300 bg-orange-50 text-orange-700 ring-1 ring-orange-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:bg-orange-50/50 hover:text-orange-600'
                      }`}
                    >
                      {d.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}