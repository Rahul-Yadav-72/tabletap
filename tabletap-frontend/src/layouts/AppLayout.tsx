
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { navByRole, roleLabel } from '../config/navigation'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  const items = navByRole[user.role]

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 flex-col bg-slate-900 text-slate-100 md:flex">
        <div className="px-6 py-5 text-xl font-bold">🍽️ TableTap</div>

        <nav className="flex-1 space-y-1 px-3">
          {items.map((item) =>
            item.path ? (
              <NavLink
                key={item.label}
                to={item.path}
                end
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-orange-500 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ) : (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-500"
              >
                <span>{item.label}</span>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-xs">
                  {item.soon}
                </span>
              </div>
            ),
          )}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <span className="font-bold md:hidden">🍽️ TableTap</span>

          <span className="hidden text-sm text-slate-500 md:block">
            {roleLabel[user.role]} panel
          </span>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-semibold text-slate-800">
                {user.fullName}
              </div>
              <div className="text-xs text-slate-500">
                {roleLabel[user.role]}
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
