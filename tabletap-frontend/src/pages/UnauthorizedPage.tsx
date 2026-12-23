import { Link } from 'react-router-dom'

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50">
      <div className="text-5xl">⛔</div>
      <h1 className="text-2xl font-bold text-slate-800">Access denied</h1>
      <p className="text-slate-500">Your role does not have permission to open this page.</p>
      <Link
        to="/"
        className="mt-2 rounded-lg bg-orange-500 px-4 py-2 font-medium text-white hover:bg-orange-600"
      >
        Go to my home
      </Link>
    </div>
  )
}