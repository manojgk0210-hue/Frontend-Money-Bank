import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Phone, TrendingUp } from 'lucide-react'
import { authApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Button, Input } from '../components/UI'
import styles from './Auth.module.css'

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [form,    setForm]    = useState({ firstName:'', lastName:'', email:'', password:'', phone:'' })
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)
  const [apiErr,  setApiErr]  = useState('')

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.firstName) e.firstName = 'Required'
    if (!form.lastName)  e.lastName  = 'Required'
    if (!form.email)     e.email     = 'Email is required'
    if (form.password.length < 8) e.password = 'Minimum 8 characters'
    if (!form.phone)     e.phone     = 'Phone is required'
    setErrors(e)
    return !Object.keys(e).length
  }

  const submit = async e => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true); setApiErr('')
    try {
      const res = await authApi.register(form)
      login(res.data.data)
      navigate('/dashboard')
    } catch (err) {
      setApiErr(err.response?.data?.message || 'Registration failed')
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

      <div className={`${styles.card} ${styles.cardWide}`}>
        <div className={styles.brand}>
          <div className={styles.brandMark}><TrendingUp size={22} strokeWidth={2.5}/></div>
          <span>Money Bank</span>
        </div>

        <div className={styles.heading}>
          <h1>Create an account</h1>
          <p>Join thousands of users banking smarter</p>
        </div>

        {apiErr && <div className={styles.apiError}>{apiErr}</div>}

        <form onSubmit={submit} className={styles.form}>
          <div className={styles.row}>
            <Input label="First Name" icon={User} placeholder="Rahul" value={form.firstName} onChange={set('firstName')} error={errors.firstName}/>
            <Input label="Last Name"  icon={User} placeholder="Sharma" value={form.lastName}  onChange={set('lastName')}  error={errors.lastName}/>
          </div>
          <Input label="Email Address" type="email" icon={Mail} placeholder="you@example.com" value={form.email}    onChange={set('email')}    error={errors.email}/>
          <Input label="Password"      type="password"  icon={Lock} placeholder="Min. 8 characters"  value={form.password} onChange={set('password')} error={errors.password}/>
          <Input label="Phone Number"  icon={Phone} placeholder="+91 98765 43210" value={form.phone}    onChange={set('phone')}    error={errors.phone}/>

          <Button type="submit" loading={loading} fullWidth size="lg">
            Create Account
          </Button>
        </form>

        <p className={styles.switchLink}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
