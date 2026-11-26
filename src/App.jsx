import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import HomePage           from './pages/HomePage'
import LoginPage          from './pages/LoginPage'
import RegisterPage       from './pages/RegisterPage'
import AdminRegisterPage  from './pages/AdminRegisterPage'
import DashboardPage      from './pages/DashboardPage'
import AccountsPage       from './pages/AccountsPage'
import TransactionsPage   from './pages/TransactionsPage'
import TransferPage       from './pages/TransferPage'
const PayPage = lazy(() => import('./pages/PayPage'))
import AdminDashboardPage from './pages/AdminDashboardPage'
import Layout             from './components/Layout'

function ProtectedRoute({ children }) {
  const { isLoggedIn, ready } = useAuth()
  if (!ready) return null
  return isLoggedIn ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const { user, ready } = useAuth()
  if (!ready) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />
  return children
}

function PublicRoute({ children }) {
  const { isLoggedIn, ready } = useAuth()
  if (!ready) return null
  // If logged in, redirect away from auth pages but NOT from home
  return isLoggedIn ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Landing page — always accessible */}
          <Route path="/" element={<HomePage />} />

          {/* Auth pages */}
          <Route path="/login"          element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register"       element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/admin/register" element={<PublicRoute><AdminRegisterPage /></PublicRoute>} />

          {/* Protected routes (any logged-in user) */}
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/dashboard"    element={<DashboardPage />} />
            <Route path="/accounts"     element={<AccountsPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/transfer"     element={<TransferPage />} />
            <Route path="/pay"          element={<Suspense fallback={null}><PayPage /></Suspense>} />

            {/* Admin-only route */}
            <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
