import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wallet, TrendingUp, ArrowUpRight, ArrowDownLeft, Plus, RefreshCw } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { accountApi, transactionApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Card, StatCard, PageHeader, Badge, Button, Empty, Skeleton, ToastContainer } from '../components/UI'
import styles from './Dashboard.module.css'

const fmt = n => '₹' + parseFloat(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })

function TxRow({ tx, currentAccNum }) {
  const isCredit = tx.toAccountNumber === currentAccNum
  return (
    <div className={styles.txRow}>
      <div className={`${styles.txIcon} ${isCredit ? styles.txIconCredit : styles.txIconDebit}`}>
        {isCredit ? <ArrowDownLeft size={16}/> : <ArrowUpRight size={16}/>}
      </div>
      <div className={styles.txInfo}>
        <span className={styles.txType}>{tx.type}</span>
        <span className={styles.txRef}>{tx.referenceNumber}</span>
      </div>
      <div className={styles.txRight}>
        <span className={`${styles.txAmount} ${isCredit ? styles.txAmountCredit : styles.txAmountDebit}`}>
          {isCredit ? '+' : '-'}{fmt(tx.amount)}
        </span>
        <span className={styles.txDate}>{new Date(tx.createdAt).toLocaleDateString('en-IN')}</span>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user }  = useAuth()
  const navigate  = useNavigate()
  const [accounts,     setAccounts]     = useState([])
  const [transactions, setTransactions] = useState([])
  const [activeAcc,    setActiveAcc]    = useState(null)
  const [loading,      setLoading]      = useState(true)

  const totalBalance = accounts.reduce((s, a) => s + parseFloat(a.balance || 0), 0)
  const totalDeposits = transactions.filter(t => t.type === 'DEPOSIT').reduce((s,t) => s + parseFloat(t.amount), 0)
  const totalSpent    = transactions.filter(t => t.type !== 'DEPOSIT').reduce((s,t) => s + parseFloat(t.amount), 0)

  // Build mini chart data from transactions
  const chartData = (() => {
    const map = {}
    transactions.forEach(t => {
      const d = new Date(t.createdAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short' })
      if (!map[d]) map[d] = { date: d, balance: 0 }
      map[d].balance += parseFloat(t.amount)
    })
    return Object.values(map).slice(-7).reverse()
  })()

  useEffect(() => {
    const load = async () => {
      try {
        const res = await accountApi.getAll()
        const accs = res.data.data || []
        setAccounts(accs)
        if (accs.length > 0) {
          setActiveAcc(accs[0])
          const txRes = await transactionApi.history(accs[0].accountNumber, 0, 10)
          setTransactions(txRes.data.data?.content || [])
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const switchAccount = async (acc) => {
    setActiveAcc(acc)
    try {
      const res = await transactionApi.history(acc.accountNumber, 0, 10)
      setTransactions(res.data.data?.content || [])
    } catch (e) {}
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className={styles.page}>
      <ToastContainer />

      <PageHeader
        title={`${greeting}, ${user?.firstName} 👋`}
        subtitle="Here's what's happening with your finances today."
        action={
          <Button size="sm" onClick={() => navigate('/accounts')} >
            <Plus size={15}/> New Account
          </Button>
        }
      />

      {/* Stat row */}
      <div className={`${styles.statsGrid} fade-up`}>
        {loading ? (
          [1,2,3].map(i => <Skeleton key={i} height={112} radius={14}/>)
        ) : (
          <>
            <StatCard label="Total Balance" value={fmt(totalBalance)} icon={Wallet}    color="accent" />
            <StatCard label="Total Deposits" value={fmt(totalDeposits)} icon={TrendingUp} color="green" />
            <StatCard label="Total Sent"     value={fmt(totalSpent)}   icon={ArrowUpRight} color="red" />
          </>
        )}
      </div>

      <div className={styles.middle}>
        {/* Account cards */}
        <div className={`${styles.accountsSection} fade-up delay-1`}>
          <div className={styles.sectionHead}>
            <h2>Your Accounts</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/accounts')}>View all</Button>
          </div>
          <div className={styles.accountCards}>
            {loading ? [1,2].map(i => <Skeleton key={i} height={130} radius={14}/>) :
             accounts.length === 0 ? (
               <Empty icon={Wallet} title="No accounts yet" desc="Open your first account to get started" />
             ) : accounts.map(acc => (
              <div
                key={acc.id}
                className={`${styles.accountCard} ${activeAcc?.id === acc.id ? styles.accountCardActive : ''}`}
                onClick={() => switchAccount(acc)}
              >
                <div className={styles.accTop}>
                  <Badge variant={acc.status === 'ACTIVE' ? 'success' : 'danger'}>{acc.status}</Badge>
                  <span className={styles.accType}>{acc.accountType}</span>
                </div>
                <div className={styles.accBalance}>{fmt(acc.balance)}</div>
                <div className={styles.accNum}>{acc.accountNumber}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <Card className={`${styles.chartCard} fade-up delay-2`}>
            <h2 className={styles.sectionTitle}>Activity (Last 7 days)</h2>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#00d4ff" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill:'#4a5568', fontSize:11 }} axisLine={false} tickLine={false}/>
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background:'#111827', border:'1px solid #1e2d42', borderRadius:8, fontSize:12 }}
                  labelStyle={{ color:'#8892a4' }}
                  itemStyle={{ color:'#00d4ff' }}
                />
                <Area type="monotone" dataKey="balance" stroke="#00d4ff" strokeWidth={2} fill="url(#grad)"/>
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        )}
      </div>

      {/* Transactions */}
      <Card className="fade-up delay-3">
        <div className={styles.sectionHead}>
          <h2>Recent Transactions
            {activeAcc && <span className={styles.accLabel}> — {activeAcc.accountNumber}</span>}
          </h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/transactions')}>
            <RefreshCw size={13}/> View all
          </Button>
        </div>

        {loading ? (
          <div style={{ display:'flex', flexDirection:'column', gap:12, marginTop:16 }}>
            {[1,2,3].map(i => <Skeleton key={i} height={56} radius={10}/>)}
          </div>
        ) : transactions.length === 0 ? (
          <Empty icon={ArrowUpRight} title="No transactions yet" desc="Make a deposit or transfer to get started" />
        ) : (
          <div className={styles.txList}>
            {transactions.map(tx => (
              <TxRow key={tx.id} tx={tx} currentAccNum={activeAcc?.accountNumber} />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
