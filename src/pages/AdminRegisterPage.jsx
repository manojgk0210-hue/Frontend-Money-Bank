import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Phone, Shield, Key, TrendingUp } from 'lucide-react'
import { authApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Button, Input } from '../components/UI'
import styles from './Auth.module.css'

export default function AdminRegisterPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    password: '', phone: '', adminSecretKey: ''
  })
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)
  const [apiErr,  setApiErr]  = useState('')

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.firstName)     e.firstName     = 'Required'
    if (!form.lastName)      e.lastName      = 'Required'
    if (!form.email)         e.email         = 'Email is required'
    if (form.password.length < 8) e.password = 'Minimum 8 characters'
    if (!form.phone)         e.phone         = 'Phone is required'
    if (!form.adminSecretKey) e.adminSecretKey = 'Secret key is required'
    setErrors(e)
    return !Object.keys(e).length
  }

  const submit = async e => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true); setApiErr('')
    try {
      const res = await authApi.registerAdmin(form)
      login(res.data.data)
      navigate('/admin')
    } catch (err) {
      setApiErr(err.response?.data?.message || 'Registration failed. Check your secret key.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.bg}>
        <div className={styles.bgOrb1} style={{ background: 'radial-gradient(circle, rgba(245,200,66,0.08) 0%, transparent 70%)' }} />
        <div className={styles.bgOrb2} style={{ background: 'radial-gradient(circle, rgba(255,77,106,0.07) 0%, transparent 70%)' }} />
        <div className={styles.bgGrid} />
      </div>

      <div className={`${styles.card} ${styles.cardWide}`}>
        <div className={styles.brand}>
          <div className={styles.brandMark} style={{ background: 'linear-gradient(135deg, #f5c842, #ff8c00)' }}>
            <Shield size={20} strokeWidth={2.5} />
          </div>
          <span>Money Bank <span style={{ color: '#f5c842', fontSize: 13 }}>Admin</span></span>
        </div>

        <div className={styles.heading}>
          <h1>Create Admin Account</h1>
          <p>Only authorized personnel with the secret key can register as admin</p>
        </div>

        {/* Warning banner */}
        <div style={{
          padding: '12px 16px',
          background: 'rgba(245,200,66,0.08)',
          border: '1px solid rgba(245,200,66,0.25)',
          borderRadius: 10,
          color: '#f5c842',
          fontSize: 13,
          display: 'flex',
          gap: 8,
          alignItems: 'flex-start',
          marginBottom: 4,
        }}>
          <Shield size={15} style={{ marginTop: 1, flexShrink: 0 }} />
          <span>Admin accounts have full access to all users, accounts and transactions. Keep credentials secure.</span>
        </div>

        {apiErr && <div className={styles.apiError}>{apiErr}</div>}

        <form onSubmit={submit} className={styles.form}>
          <div className={styles.row}>
            <Input label="First Name" icon={User}  placeholder="Admin" value={form.firstName} onChange={set('firstName')} error={errors.firstName} />
            <Input label="Last Name"  icon={User}  placeholder="User"  value={form.lastName}  onChange={set('lastName')}  error={errors.lastName} />
          </div>
          <Input label="Email Address" type="email"    icon={Mail}   placeholder="admin@fintechbank.com" value={form.email}    onChange={set('email')}    error={errors.email} />
          <Input label="Password"      type="password" icon={Lock}   placeholder="Min. 8 characters"    value={form.password} onChange={set('password')} error={errors.password} />
          <Input label="Phone Number"  icon={Phone}  placeholder="+91 98765 43210" value={form.phone} onChange={set('phone')} error={errors.phone} />

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: 16 }}>
            <Input
              label="Admin Secret Key"
              type="password"
              icon={Key}
              placeholder="Enter the admin secret key"
              value={form.adminSecretKey}
              onChange={set('adminSecretKey')}
              error={errors.adminSecretKey}
            />
            <p style={{ fontSize: 11, color: '#4a5568', marginTop: 6 }}>
              Default dev key: <code style={{ color: '#f5c842' }}>FINTECH_ADMIN_2024</code> — change via ADMIN_SECRET_KEY env variable in production
            </p>
          </div>

          <Button type="submit" loading={loading} fullWidth size="lg"
            style={{ background: 'linear-gradient(135deg, #f5c842, #ff8c00)', color: '#000' }}>
            <Shield size={16} /> Create Admin Account
          </Button>
        </form>

        <p className={styles.switchLink}>
          Already have an account? <Link to="/login">Sign in</Link>
          {' · '}
          <Link to="/register">Customer register</Link>
        </p>
      </div>
    </div>
  )
}
