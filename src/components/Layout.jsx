import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, CreditCard, ArrowLeftRight, QrCode,
  History, LogOut, Menu, X, TrendingUp, Bell,
  ChevronDown, ShieldCheck
} from 'lucide-react'
import styles from './Layout.module.css'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const isAdmin = user?.role === 'ADMIN'

  const customerNav = [
    { to: '/dashboard',    label: 'Dashboard',   icon: LayoutDashboard },
    { to: '/accounts',     label: 'Accounts',    icon: CreditCard },
    { to: '/transfer',     label: 'Transfer',    icon: ArrowLeftRight },
    { to: '/pay',          label: 'Pay',         icon: QrCode },
    { to: '/transactions', label: 'Transactions',icon: History },
  ]

  const adminNav = [
    { to: '/admin', label: 'Admin Panel', icon: ShieldCheck },
    ...customerNav,
  ]

  const nav = isAdmin ? adminNav : customerNav

  const handleLogout = () => { logout(); navigate('/login') }
  const initials = user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : 'U'

  return (
    <div className={styles.shell}>
      {open && <div className={styles.overlay} onClick={() => setOpen(false)} />}

      <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ''}`}>
        <div className={styles.logo}>
          <div className={styles.logoMark}>
            <TrendingUp size={18} strokeWidth={2.5} />
          </div>
          <div>
            <div>Money Bank</div>
            {isAdmin && (
              <div style={{ fontSize: 10, color: '#f5c842', fontWeight: 700,
                letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Admin
              </div>
            )}
          </div>
        </div>

        <nav className={styles.nav}>
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to} to={to}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navActive : ''} ${
                  label === 'Admin Panel' ? styles.navAdmin : ''}`}
              onClick={() => setOpen(false)}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button className={styles.logoutBtn} onClick={handleLogout}>
          <LogOut size={17} strokeWidth={1.8} />
          <span>Sign Out</span>
        </button>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <button className={styles.hamburger} onClick={() => setOpen(o => !o)}>
            {open ? <X size={20}/> : <Menu size={20}/>}
          </button>

          <div className={styles.topbarRight}>
            <button className={styles.iconBtn}>
              <Bell size={18} strokeWidth={1.8} />
              <span className={styles.notifDot} />
            </button>

            <div className={styles.userMenu} onClick={() => setShowUserMenu(v => !v)}>
              <div className={styles.avatar}
                style={isAdmin ? { background: 'linear-gradient(135deg, #f5c842, #ff8c00)', color: '#000' } : {}}>
                {initials}
              </div>
              <div className={styles.userInfo}>
                <span className={styles.userName}>{user?.firstName} {user?.lastName}</span>
                <span className={styles.userRole}
                  style={isAdmin ? { color: '#f5c842' } : {}}>{user?.role}</span>
              </div>
              <ChevronDown size={15} className={styles.chevron} />
              {showUserMenu && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <span>{user?.email}</span>
                  </div>
                  <button onClick={handleLogout}>
                    <LogOut size={14}/> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
