import { useState, useEffect } from 'react'
import styles from './UI.module.css'

// ── Card ─────────────────────────────────────────────────────────────────
export function Card({ children, className = '', glow = false, onClick }) {
  return (
    <div
      className={`${styles.card} ${glow ? styles.cardGlow : ''} ${onClick ? styles.cardClickable : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

// ── Button ───────────────────────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', loading, disabled, onClick, type = 'button', className = '', fullWidth }) {
  return (
    <button
      type={type}
      className={`${styles.btn} ${styles[`btn_${variant}`]} ${styles[`btn_${size}`]} ${fullWidth ? styles.btnFull : ''} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? <span className={styles.spinner} /> : children}
    </button>
  )
}

// ── Input ────────────────────────────────────────────────────────────────
export function Input({ label, error, icon: Icon, type = 'text', className = '', ...props }) {
  return (
    <div className={`${styles.inputWrap} ${className}`}>
      {label && <label className={styles.label}>{label}</label>}
      <div className={styles.inputInner}>
        {Icon && <Icon size={16} className={styles.inputIcon} />}
        <input
          type={type}
          className={`${styles.input} ${Icon ? styles.inputWithIcon : ''} ${error ? styles.inputError : ''}`}
          {...props}
        />
      </div>
      {error && <span className={styles.errorMsg}>{error}</span>}
    </div>
  )
}

// ── Select ───────────────────────────────────────────────────────────────
export function Select({ label, error, children, className = '', ...props }) {
  return (
    <div className={`${styles.inputWrap} ${className}`}>
      {label && <label className={styles.label}>{label}</label>}
      <select className={`${styles.input} ${styles.select} ${error ? styles.inputError : ''}`} {...props}>
        {children}
      </select>
      {error && <span className={styles.errorMsg}>{error}</span>}
    </div>
  )
}

// ── Badge ────────────────────────────────────────────────────────────────
export function Badge({ children, variant = 'default' }) {
  return <span className={`${styles.badge} ${styles[`badge_${variant}`]}`}>{children}</span>
}

// ── Stat card ────────────────────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon, color = 'accent', trend, className = '' }) {
  return (
    <Card className={`${styles.statCard} ${className}`}>
      <div className={styles.statTop}>
        <span className={styles.statLabel}>{label}</span>
        <div className={`${styles.statIcon} ${styles[`statIcon_${color}`]}`}>
          <Icon size={18} strokeWidth={1.8} />
        </div>
      </div>
      <div className={styles.statValue}>{value}</div>
      {trend && <div className={`${styles.statTrend} ${trend > 0 ? styles.trendUp : styles.trendDown}`}>
        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
      </div>}
    </Card>
  )
}

// ── Page header ──────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className={styles.pageHeader}>
      <div>
        <h1 className={styles.pageTitle}>{title}</h1>
        {subtitle && <p className={styles.pageSubtitle}>{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

// ── Empty state ──────────────────────────────────────────────────────────
export function Empty({ icon: Icon, title, desc }) {
  return (
    <div className={styles.empty}>
      {Icon && <Icon size={40} className={styles.emptyIcon} />}
      <p className={styles.emptyTitle}>{title}</p>
      {desc && <p className={styles.emptyDesc}>{desc}</p>}
    </div>
  )
}

// ── Toast ────────────────────────────────────────────────────────────────
let toastListeners = []
export function toast(message, type = 'success') {
  toastListeners.forEach(fn => fn({ message, type, id: Date.now() }))
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const handler = (t) => {
      setToasts(prev => [...prev, t])
      setTimeout(() => setToasts(prev => prev.filter(x => x.id !== t.id)), 3500)
    }
    toastListeners.push(handler)
    return () => { toastListeners = toastListeners.filter(f => f !== handler) }
  }, [])

  return (
    <div className={styles.toastContainer}>
      {toasts.map(t => (
        <div key={t.id} className={`${styles.toast} ${styles[`toast_${t.type}`]} fade-up`}>
          {t.message}
        </div>
      ))}
    </div>
  )
}

// ── Skeleton ─────────────────────────────────────────────────────────────
export function Skeleton({ width = '100%', height = 20, radius = 6 }) {
  return <div className="skeleton" style={{ width, height, borderRadius: radius }} />
}
