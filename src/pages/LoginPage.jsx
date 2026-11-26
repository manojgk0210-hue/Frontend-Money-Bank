import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, TrendingUp, Eye, EyeOff } from 'lucide-react'
import { authApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Button, Input } from '../components/UI'
import styles from './Auth.module.css'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [form,    setForm]    = useState({ email: '', password: '' })
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)
  const [showPw,  setShowPw]  = useState(false)
  const [apiErr,  setApiErr]  = useState('')

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.email)    e.email    = 'Email is required'
    if (!form.password) e.password = 'Password is required'
    setErrors(e)
    return !Object.keys(e).length
  }

  const submit = async e => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true); setApiErr('')
    try {
      const res = await authApi.login(form)
      login(res.data.data)
      navigate('/dashboard')
    } catch (err) {
      setApiErr(err.response?.data?.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.bg}>
        <div className={styles.bgOrb1} />
        <div className={styles.bgOrb2} />
        <div className={styles.bgGrid} />
      </div>

      <div className={styles.card}>
        <div className={styles.brand}>
          <div className={styles.brandMark}>
            <TrendingUp size={22} strokeWidth={2.5} />
          </div>
          <span>Money Bank</span>
        </div>

        <div className={styles.heading}>
          <h1>Welcome back</h1>
          <p>Sign in to your account to continue</p>
        </div>

        {apiErr && <div className={styles.apiError}>{apiErr}</div>}

        <form onSubmit={submit} className={styles.form}>
          <Input
            label="Email Address"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            value={form.email}
            onChange={set('email')}
            error={errors.email}
          />

          <div className={styles.pwWrap}>
            <Input
              label="Password"
              type={showPw ? 'text' : 'password'}
              icon={Lock}
              placeholder="••••••••"
              value={form.password}
              onChange={set('password')}
              error={errors.password}
            />
            <button type="button" className={styles.eyeBtn} onClick={() => setShowPw(v => !v)}>
              {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
            </button>
          </div>

          <Button type="submit" loading={loading} fullWidth size="lg">
            Sign In
          </Button>
        </form>

        <p className={styles.switchLink}>
          Don't have an account?{' '}
          <Link to="/register">Create one</Link>
        </p>

        <div className={styles.divider}><span>or</span></div>

        <Link to="/admin/register" className={styles.adminLink}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          Register as Admin
        </Link>
      </div>
    </div>
  )
}
