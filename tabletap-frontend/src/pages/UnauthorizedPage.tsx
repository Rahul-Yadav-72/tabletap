import { Link } from 'react-router-dom'

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl ring-1 ring-red-100">
          ⛔
        </div>

        <div className="mt-5 inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Error 403
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          Access denied
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Your role does not have permission to open this page. Please return to
          your workspace home.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-orange-500/20 transition-all hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/20"
        >
          Go to my home
        </Link>
      </div>
    </div>
  )
}