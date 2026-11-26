import { useState, useEffect } from 'react'
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight, IndianRupee } from 'lucide-react'
import { accountApi, transactionApi } from '../services/api'
import { Card, PageHeader, Button, Input, Select, toast, ToastContainer } from '../components/UI'
import styles from './Transfer.module.css'

const fmt = n => '₹' + parseFloat(n||0).toLocaleString('en-IN', { minimumFractionDigits: 2 })

const TABS = [
  { id:'deposit',  label:'Deposit',  icon: ArrowDownLeft,  color:'green' },
  { id:'withdraw', label:'Withdraw', icon: ArrowUpRight,   color:'red'   },
  { id:'transfer', label:'Transfer', icon: ArrowLeftRight, color:'accent'},
]

export default function TransferPage() {
  const [accounts, setAccounts] = useState([])
  const [tab,      setTab]      = useState('deposit')
  const [form,     setForm]     = useState({ accountNumber:'', toAccountNumber:'', amount:'', description:'' })
  const [errors,   setErrors]   = useState({})
  const [loading,  setLoading]  = useState(false)
  const [accsLoading, setAccsLoading] = useState(true)
  const [lastTx,   setLastTx]   = useState(null)

  const set = k => e => { setForm(f => ({...f, [k]: e.target.value})); setErrors(er => ({...er, [k]: ''})) }

  useEffect(() => {
    accountApi.getAll().then(res => {
      const accs = res.data.data || []
      setAccounts(accs)
      if (accs.length > 0) setForm(f => ({...f, accountNumber: accs[0].accountNumber}))
    }).finally(() => setAccsLoading(false))
  }, [])

  const validate = () => {
    const e = {}
    if (!form.accountNumber) e.accountNumber = 'Select an account'
    if (!form.amount || parseFloat(form.amount) < 1) e.amount = 'Enter a valid amount (min ₹1)'
    if (tab === 'transfer') {
      if (!form.toAccountNumber) e.toAccountNumber = 'Enter destination account number'
      if (form.toAccountNumber === form.accountNumber) e.toAccountNumber = 'Cannot transfer to same account'
    }
    setErrors(e)
    return !Object.keys(e).length
  }

  const submit = async () => {
    if (!validate()) return
    setLoading(true); setLastTx(null)
    try {
      let res
      const amount = parseFloat(form.amount)
      if (tab === 'deposit') {
        res = await transactionApi.deposit({ accountNumber: form.accountNumber, amount, description: form.description })
      } else if (tab === 'withdraw') {
        res = await transactionApi.withdraw({ accountNumber: form.accountNumber, amount, description: form.description })
      } else {
        res = await transactionApi.transfer({
          fromAccountNumber: form.accountNumber,
          toAccountNumber: form.toAccountNumber,
          amount, description: form.description
        })
      }
      setLastTx(res.data.data)
      toast(`${tab.charAt(0).toUpperCase()+tab.slice(1)} of ${fmt(amount)} successful!`, 'success')
      setForm(f => ({...f, amount:'', description:'', toAccountNumber:''}))
      // Refresh accounts
      const aRes = await accountApi.getAll()
      setAccounts(aRes.data.data || [])
    } catch (e) {
      toast(e.response?.data?.message || 'Transaction failed', 'error')
    } finally { setLoading(false) }
  }

  const activeAccount = accounts.find(a => a.accountNumber === form.accountNumber)

  return (
    <div>
      <ToastContainer />
      <PageHeader title="Move Money" subtitle="Deposit, withdraw or transfer funds instantly"/>

      <div className={styles.layout}>
        {/* Form panel */}
        <Card className={styles.formCard}>
          {/* Tab switcher */}
          <div className={styles.tabs}>
            {TABS.map(t => (
              <button
                key={t.id}
                className={`${styles.tab} ${tab === t.id ? `${styles.tabActive} ${styles[`tabActive_${t.color}`]}` : ''}`}
                onClick={() => { setTab(t.id); setErrors({}) }}
              >
                <t.icon size={16}/>
                {t.label}
              </button>
            ))}
          </div>

          <div className={styles.formBody}>
            {/* Account picker */}
            <Select
              label={tab === 'transfer' ? 'From Account' : 'Account'}
              value={form.accountNumber}
              onChange={set('accountNumber')}
              error={errors.accountNumber}
            >
              {accounts.map(a => (
                <option key={a.id} value={a.accountNumber}>
                  {a.accountNumber} — {fmt(a.balance)} ({a.accountType})
                </option>
              ))}
            </Select>

            {/* Destination account (transfer only) */}
            {tab === 'transfer' && (
              <Input
                label="To Account Number"
                placeholder="FT0012345678"
                value={form.toAccountNumber}
                onChange={set('toAccountNumber')}
                error={errors.toAccountNumber}
              />
            )}

            {/* Amount */}
            <Input
              label="Amount"
              type="number"
              min="1"
              step="0.01"
              icon={IndianRupee}
              placeholder="0.00"
              value={form.amount}
              onChange={set('amount')}
              error={errors.amount}
            />

            {/* Description */}
            <Input
              label="Description (optional)"
              placeholder="Add a note..."
              value={form.description}
              onChange={set('description')}
            />

            <Button loading={loading} onClick={submit} fullWidth size="lg">
              {TABS.find(t => t.id === tab)?.label}  ₹{form.amount || '0.00'}
            </Button>
          </div>
        </Card>

        {/* Right panel */}
        <div className={styles.right}>
          {/* Balance preview */}
          {activeAccount && (
            <Card className={`${styles.balanceCard} fade-up`}>
              <div className={styles.balanceLabel}>Available Balance</div>
              <div className={styles.balanceValue}>{fmt(activeAccount.balance)}</div>
              <div className={styles.balanceSub}>{activeAccount.accountNumber} · {activeAccount.accountType}</div>
            </Card>
          )}

          {/* Last transaction receipt */}
          {lastTx && (
            <Card className={`${styles.receiptCard} fade-up`}>
              <div className={styles.receiptCheck}>✓</div>
              <div className={styles.receiptTitle}>Transaction Complete</div>
              <div className={styles.receiptAmount}>{fmt(lastTx.amount)}</div>
              <div className={styles.receiptRows}>
                <div className={styles.receiptRow}><span>Reference</span><span>{lastTx.referenceNumber}</span></div>
                <div className={styles.receiptRow}><span>Type</span><span>{lastTx.type}</span></div>
                <div className={styles.receiptRow}><span>Balance After</span><span>{fmt(lastTx.balanceAfter)}</span></div>
                <div className={styles.receiptRow}><span>Status</span><span style={{color:'var(--green)'}}>{lastTx.status}</span></div>
              </div>
            </Card>
          )}

          {/* Tips */}
          <Card className={styles.tipsCard}>
            <div className={styles.tipsTitle}>💡 Tips</div>
            {tab === 'deposit'  && <p>Deposits reflect immediately on your balance.</p>}
            {tab === 'withdraw' && <p>Ensure sufficient balance before withdrawing.</p>}
            {tab === 'transfer' && <p>Ask the recipient for their exact account number starting with FT.</p>}
          </Card>
        </div>
      </div>
    </div>
  )
}
