import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './auth/ProtectedRoute'
import { useAuth } from './auth/useAuth'
import { roleHome } from './config/navigation'
import AppLayout from './layouts/AppLayout'
import CustomerTablePage from './pages/CustomerTablePage'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import UnauthorizedPage from './pages/UnauthorizedPage'
import RestaurantsPage from './pages/admin/RestaurantsPage'
import BranchesPage from './pages/owner/BranchesPage'
import TablesPage from './pages/owner/TablesPage'
import type { Role } from './types/auth'
import MenuPage from './pages/owner/MenuPage'

function HomeRedirect() {
  const { user } = useAuth()
  return <Navigate to={user ? roleHome[user.role] : '/login'} replace />
}

const roleRoutes = Object.entries(roleHome) as [Role, string][]

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/t/:token" element={<CustomerTablePage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomeRedirect />} />

          {roleRoutes.map(([role, path]) => (
            <Route key={role} element={<ProtectedRoute allowedRoles={[role]} />}>
              <Route path={path} element={<DashboardPage />} />
            </Route>
          ))}

          <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
            <Route path="/admin/restaurants" element={<RestaurantsPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['OWNER']} />}>
            <Route path="/owner/branches" element={<BranchesPage />} />
            <Route path="/owner/tables" element={<TablesPage />} />
            <Route path="/owner/menu" element={<MenuPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}