import { useState, useEffect } from 'react'
import {
  Users, CreditCard, Activity, DollarSign, ShieldAlert,
  ChevronLeft, ChevronRight, Trash2, RefreshCw, Search,
  PlusCircle, MinusCircle, X, ArrowUpRight, ArrowDownLeft, Wallet
} from 'lucide-react'
import { adminApi } from '../services/api'
import { Card, PageHeader, Badge, Button, StatCard,
         Empty, Skeleton, toast, ToastContainer } from '../components/UI'
import styles from './Admin.module.css'

const fmt = n => '₹' + parseFloat(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })
const STATUS_VARIANT = { ACTIVE: 'success', SUSPENDED: 'warning', CLOSED: 'danger' }
const ROLE_VARIANT   = { ADMIN: 'accent', CUSTOMER: 'default' }
const TABS = ['Overview', 'Users', 'Accounts', 'Transactions']

// ── Fund Modal ────────────────────────────────────────────────────────────
function FundModal({ account, onClose, onSuccess }) {
  const [operation, setOperation] = useState('CREDIT')
  const [amount,    setAmount]    = useState('')
  const [reason,    setReason]    = useState('')
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState('')

  const isCredit = operation === 'CREDIT'

  const submit = async () => {
    const amt = parseFloat(amount)
    if (!amount || isNaN(amt) || amt < 1) { setError('Enter a valid amount (min ₹1)'); return }
    if (!isCredit && amt > parseFloat(account.balance)) {
      setError('Insufficient balance. Available: ' + fmt(account.balance)); return
    }
    setLoading(true); setError('')
    try {
      const res = await adminApi.fundAccount({
        accountNumber: account.accountNumber,
        amount: amt, operation,
        reason: reason.trim() || null,
      })
      toast(
        (isCredit ? 'Credited ' : 'Debited ') + fmt(amt) +
        (isCredit ? ' to ' : ' from ') + account.accountNumber,
        'success'
      )
      onSuccess(res.data.data)
      onClose()
    } catch (e) {
      setError(e.response?.data?.message || 'Transaction failed')
    } finally { setLoading(false) }
  }

  const newBalance = isCredit
    ? parseFloat(account.balance) + (parseFloat(amount) || 0)
    : parseFloat(account.balance) - (parseFloat(amount) || 0)

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: 440 }}>

        <div className={styles.modalHead}>
          <div>
            <h2 style={{ fontFamily:'Manrope,sans-serif', fontSize:20, fontWeight:700 }}>
              Adjust Balance
            </h2>
            <p style={{ fontSize:12, color:'#4a5568', marginTop:4 }}>
              {account.accountNumber} · {account.ownerName}
            </p>
          </div>
          <button className={styles.closeBtn} onClick={onClose}><X size={18}/></button>
        </div>

        <div className={styles.currentBalance}>
          <Wallet size={15}/>
          <span>Current Balance:</span>
          <strong style={{ color:'#f5c842' }}>{fmt(account.balance)}</strong>
        </div>

        <div className={styles.opToggle}>
          <button
            className={`${styles.opBtn} ${isCredit ? styles.opBtnCredit : ''}`}
            onClick={() => { setOperation('CREDIT'); setError('') }}>
            <PlusCircle size={16}/> Credit (Add Money)
          </button>
          <button
            className={`${styles.opBtn} ${!isCredit ? styles.opBtnDebit : ''}`}
            onClick={() => { setOperation('DEBIT'); setError('') }}>
            <MinusCircle size={16}/> Debit (Remove Money)
          </button>
        </div>

        <div className={styles.fundField}>
          <label className={styles.fundLabel}>Amount (₹)</label>
          <div className={styles.fundAmountWrap}>
            <span className={styles.fundCurrency}>₹</span>
            <input
              className={styles.fundInput}
              type="number" min="1" step="0.01" placeholder="0.00"
              value={amount}
              onChange={e => { setAmount(e.target.value); setError('') }}
              autoFocus
            />
          </div>
          <div className={styles.quickAmounts}>
            {[500,1000,5000,10000].map(q => (
              <button key={q} className={styles.quickBtn} onClick={() => setAmount(String(q))}>
                ₹{q.toLocaleString('en-IN')}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.fundField}>
          <label className={styles.fundLabel}>Reason / Note (optional)</label>
          <input
            className={styles.fundInput} style={{ paddingLeft:14 }}
            type="text"
            placeholder={isCredit ? 'e.g. Welcome bonus, Refund...' : 'e.g. Fee, Fraud deduction...'}
            value={reason} onChange={e => setReason(e.target.value)}
          />
        </div>

        {amount && parseFloat(amount) >= 1 && (
          <div className={`${styles.preview} ${isCredit ? styles.previewCredit : styles.previewDebit}`}>
            <div className={styles.previewRow}>
              <span>Current Balance</span><span>{fmt(account.balance)}</span>
            </div>
            <div className={styles.previewRow}>
              <span>{isCredit ? 'Adding' : 'Removing'}</span>
              <span style={{ color: isCredit ? 'var(--green)' : 'var(--red)' }}>
                {isCredit ? '+' : '-'}{fmt(parseFloat(amount) || 0)}
              </span>
            </div>
            <div className={styles.previewDivider}/>
            <div className={styles.previewRow} style={{ fontWeight:700 }}>
              <span>New Balance</span>
              <span style={{ color:'#f0f4ff', fontSize:16 }}>{fmt(newBalance)}</span>
            </div>
          </div>
        )}

        {error && <div className={styles.fundError}>{error}</div>}

        <div className={styles.modalBtns} style={{ marginTop:8 }}>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={loading} onClick={submit}
            style={isCredit
              ? { background:'linear-gradient(135deg,#00e5a0,#00a86b)', color:'#000' }
              : { background:'linear-gradient(135deg,#ff4d6a,#cc0033)', color:'#fff' }}>
            {isCredit
              ? <><PlusCircle size={15}/> Credit Account</>
              : <><MinusCircle size={15}/> Debit Account</>}
          </Button>
        </div>
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────
export default function AdminDashboardPage() {
  const [tab,        setTab]       = useState('Overview')
  const [stats,      setStats]     = useState(null)
  const [users,      setUsers]     = useState([])
  const [accounts,   setAccounts]  = useState([])
  const [txs,        setTxs]       = useState([])
  const [loading,    setLoading]   = useState(true)
  const [search,     setSearch]    = useState('')
  const [page,       setPage]      = useState(0)
  const [totalPages, setTotalPages]= useState(1)
  const [confirmDel, setConfirmDel]= useState(null)
  const [fundTarget, setFundTarget]= useState(null)

  const loadTab = async (t, p = 0) => {
    setLoading(true)
    try {
      if (t === 'Overview') {
        const r = await adminApi.getStats()
        setStats(r.data.data)
      } else if (t === 'Users') {
        const r = await adminApi.getAllUsers(p)
        setUsers(r.data.data.content || [])
        setTotalPages(r.data.data.totalPages || 1)
      } else if (t === 'Accounts') {
        const r = await adminApi.getAllAccounts(p)
        setAccounts(r.data.data.content || [])
        setTotalPages(r.data.data.totalPages || 1)
      } else if (t === 'Transactions') {
        const r = await adminApi.getAllTransactions(p)
        setTxs(r.data.data.content || [])
        setTotalPages(r.data.data.totalPages || 1)
      }
    } catch { toast('Failed to load data', 'error') }
    finally   { setLoading(false) }
  }

  useEffect(() => { loadTab(tab, page) }, [tab, page])

  const switchTab = t => { setTab(t); setPage(0); setSearch('') }

  const handleStatusChange = async (accountNumber, status) => {
    try {
      await adminApi.updateAccountStatus(accountNumber, status)
      toast('Account status updated', 'success')
      loadTab('Accounts', page)
    } catch { toast('Failed to update status', 'error') }
  }

  const handleRoleChange = async (userId, role) => {
    try {
      await adminApi.updateUserRole(userId, role)
      toast('Role updated to ' + role, 'success')
      loadTab('Users', page)
    } catch { toast('Failed to update role', 'error') }
  }

  const handleDelete = async (id) => {
    try {
      await adminApi.deleteUser(id)
      toast('User deleted', 'success')
      setConfirmDel(null)
      loadTab('Users', page)
    } catch { toast('Failed to delete user', 'error') }
  }

  const handleFundSuccess = (updated) => {
    setAccounts(prev => prev.map(a =>
      a.accountNumber === updated.accountNumber ? updated : a
    ))
    adminApi.getStats().then(r => setStats(r.data.data)).catch(() => {})
  }

  const filter = (arr, keys) =>
    !search ? arr : arr.filter(item =>
      keys.some(k => String(item[k] || '').toLowerCase().includes(search.toLowerCase()))
    )

  return (
    <div>
      <ToastContainer />

      <PageHeader
        title="Admin Panel"
        subtitle="Full control over all users, accounts and transactions"
        action={
          <Button size="sm" variant="secondary" onClick={() => loadTab(tab, page)}>
            <RefreshCw size={14}/> Refresh
          </Button>
        }
      />

      <div className={styles.tabBar}>
        {TABS.map(t => (
          <button key={t}
            className={`${styles.tabBtn} ${tab === t ? styles.tabBtnActive : ''}`}
            onClick={() => switchTab(t)}>
            {t === 'Overview'     && <Activity size={15}/>}
            {t === 'Users'        && <Users size={15}/>}
            {t === 'Accounts'     && <CreditCard size={15}/>}
            {t === 'Transactions' && <DollarSign size={15}/>}
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'Overview' && (
        loading
          ? <div className={styles.statsGrid}>
              {[1,2,3,4,5,6].map(i => <Skeleton key={i} height={112} radius={14}/>)}
            </div>
          : stats
            ? <div className={styles.statsGrid}>
                <StatCard label="Total Users"         value={stats.totalUsers}        icon={Users}       color="accent"/>
                <StatCard label="Total Accounts"      value={stats.totalAccounts}     icon={CreditCard}  color="green"/>
                <StatCard label="Total Transactions"  value={stats.totalTransactions} icon={Activity}    color="gold"/>
                <StatCard label="Bank Total Balance"  value={fmt(stats.totalBalanceAcrossBank)} icon={DollarSign} color="accent"/>
                <StatCard label="Active Accounts"     value={stats.activeAccounts}    icon={CreditCard}  color="green"/>
                <StatCard label="Suspended Accounts"  value={stats.suspendedAccounts} icon={ShieldAlert} color="red"/>
              </div>
            : null
      )}

      {/* Users */}
      {tab === 'Users' && (
        <Card className={styles.tableCard}>
          <div className={styles.tableToolbar}>
            <div className={styles.searchWrap}>
              <Search size={14} className={styles.searchIcon}/>
              <input className={styles.searchInput} placeholder="Search name or email..."
                value={search} onChange={e => setSearch(e.target.value)}/>
            </div>
          </div>
          <div className={styles.tableHead}>
            <span>User</span><span>Phone</span><span>Accounts</span>
            <span>Total Balance</span><span>Role</span><span>Actions</span>
          </div>
          {loading
            ? [1,2,3,4].map(i => <Skeleton key={i} height={58} radius={8}/>)
            : filter(users, ['firstName','lastName','email']).length === 0
              ? <Empty icon={Users} title="No users found"/>
              : filter(users, ['firstName','lastName','email']).map(u => (
                <div key={u.id} className={styles.row}>
                  <div className={styles.userCell}>
                    <div className={styles.userAvatar}>{u.firstName[0]}{u.lastName[0]}</div>
                    <div>
                      <div className={styles.userName}>{u.firstName} {u.lastName}</div>
                      <div className={styles.userEmail}>{u.email}</div>
                    </div>
                  </div>
                  <span className={styles.cellMuted}>{u.phone}</span>
                  <span className={styles.cellMuted}>{u.totalAccounts}</span>
                  <span className={styles.cellGold}>{fmt(u.totalBalance)}</span>
                  <Badge variant={ROLE_VARIANT[u.role]}>{u.role}</Badge>
                  <div className={styles.actions}>
                    <select className={styles.miniSelect} value={u.role}
                      onChange={e => handleRoleChange(u.id, e.target.value)}>
                      <option value="CUSTOMER">Customer</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                    <button className={styles.delBtn} onClick={() => setConfirmDel(u)}>
                      <Trash2 size={14}/>
                    </button>
                  </div>
                </div>
              ))}
          <Pagination page={page} totalPages={totalPages} setPage={setPage}/>
        </Card>
      )}

      {/* Accounts */}
      {tab === 'Accounts' && (
        <Card className={styles.tableCard}>
          <div className={styles.tableToolbar}>
            <div className={styles.searchWrap}>
              <Search size={14} className={styles.searchIcon}/>
              <input className={styles.searchInput}
                placeholder="Search account number or owner..."
                value={search} onChange={e => setSearch(e.target.value)}/>
            </div>
            <div className={styles.toolbarRight}>
              <div className={styles.legendItem}>
                <ArrowDownLeft size={13} style={{ color:'var(--green)' }}/> Credit = add money
              </div>
              <div className={styles.legendItem}>
                <ArrowUpRight size={13} style={{ color:'var(--red)' }}/> Debit = remove money
              </div>
            </div>
          </div>

          <div className={styles.tableHeadAccounts}>
            <span>Account</span><span>Owner</span><span>Type</span>
            <span>Balance</span><span>Status</span>
            <span>Fund Control</span><span>Status Control</span>
          </div>

          {loading
            ? [1,2,3,4].map(i => <Skeleton key={i} height={68} radius={8}/>)
            : filter(accounts, ['accountNumber','ownerName','ownerEmail']).length === 0
              ? <Empty icon={CreditCard} title="No accounts found"/>
              : filter(accounts, ['accountNumber','ownerName','ownerEmail']).map(a => (
                <div key={a.id} className={styles.rowAccounts}>
                  <span className={styles.mono}>{a.accountNumber}</span>
                  <div>
                    <div className={styles.userName}>{a.ownerName}</div>
                    <div className={styles.userEmail}>{a.ownerEmail}</div>
                  </div>
                  <span className={styles.cellMuted}>{a.accountType}</span>
                  <span className={styles.cellGold}>{fmt(a.balance)}</span>
                  <Badge variant={STATUS_VARIANT[a.status]}>{a.status}</Badge>

                  {/* Fund buttons */}
                  <div className={styles.fundBtns}>
                    <button className={styles.creditBtn}
                      onClick={() => setFundTarget(a)} title="Credit or Debit this account">
                      <PlusCircle size={13}/> Credit
                    </button>
                    <button className={styles.debitBtn}
                      onClick={() => { const acc = {...a, _startDebit: true}; setFundTarget(acc) }}
                      title="Debit this account">
                      <MinusCircle size={13}/> Debit
                    </button>
                  </div>

                  {/* Status dropdown */}
                  <select className={styles.miniSelect} value={a.status}
                    onChange={e => handleStatusChange(a.accountNumber, e.target.value)}>
                    <option value="ACTIVE">Active</option>
                    <option value="SUSPENDED">Suspend</option>
                    <option value="CLOSED">Close</option>
                  </select>
                </div>
              ))}
          <Pagination page={page} totalPages={totalPages} setPage={setPage}/>
        </Card>
      )}

      {/* Transactions */}
      {tab === 'Transactions' && (
        <Card className={styles.tableCard}>
          <div className={styles.tableHead}>
            <span>Reference</span><span>Type</span><span>Amount</span>
            <span>From</span><span>To</span><span>Status</span>
          </div>
          {loading
            ? [1,2,3,4].map(i => <Skeleton key={i} height={58} radius={8}/>)
            : txs.length === 0
              ? <Empty icon={Activity} title="No transactions"/>
              : txs.map(tx => (
                <div key={tx.id} className={styles.row}>
                  <span className={styles.mono} style={{ fontSize:11 }}>{tx.referenceNumber}</span>
                  <Badge variant={tx.type==='DEPOSIT'?'success':tx.type==='WITHDRAWAL'?'danger':'accent'}>
                    {tx.type}
                  </Badge>
                  <span className={styles.cellGold}>{fmt(tx.amount)}</span>
                  <span className={styles.mono} style={{ fontSize:11 }}>{tx.fromAccountNumber||'—'}</span>
                  <span className={styles.mono} style={{ fontSize:11 }}>{tx.toAccountNumber||'—'}</span>
                  <Badge variant={tx.status==='COMPLETED'?'success':tx.status==='FAILED'?'danger':'warning'}>
                    {tx.status}
                  </Badge>
                </div>
              ))}
          <Pagination page={page} totalPages={totalPages} setPage={setPage}/>
        </Card>
      )}

      {/* Delete modal */}
      {confirmDel && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <div className={styles.modalIcon}><Trash2 size={28}/></div>
            <h2>Delete User?</h2>
            <p>Permanently delete <strong>{confirmDel.firstName} {confirmDel.lastName}</strong>?
              All their accounts and data will be removed.</p>
            <div className={styles.modalBtns}>
              <Button variant="secondary" onClick={() => setConfirmDel(null)}>Cancel</Button>
              <Button variant="danger" onClick={() => handleDelete(confirmDel.id)}>Delete</Button>
            </div>
          </div>
        </div>
      )}

      {/* Fund modal */}
      {fundTarget && (
        <FundModal
          account={fundTarget}
          onClose={() => setFundTarget(null)}
          onSuccess={handleFundSuccess}
        />
      )}
    </div>
  )
}

function Pagination({ page, totalPages, setPage }) {
  if (totalPages <= 1) return null
  return (
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
      padding:'14px 20px', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
      <span style={{ fontSize:12, color:'#4a5568' }}>Page {page+1} of {totalPages}</span>
      <div style={{ display:'flex', gap:8 }}>
        <button disabled={page===0} onClick={() => setPage(p=>p-1)}
          style={{ background:'#1e293b', border:'1px solid rgba(255,255,255,0.07)',
            borderRadius:8, color:'#8892a4', padding:'6px 10px', cursor:'pointer',
            opacity:page===0?0.4:1 }}>
          <ChevronLeft size={15}/>
        </button>
        <button disabled={page>=totalPages-1} onClick={() => setPage(p=>p+1)}
          style={{ background:'#1e293b', border:'1px solid rgba(255,255,255,0.07)',
            borderRadius:8, color:'#8892a4', padding:'6px 10px', cursor:'pointer',
            opacity:page>=totalPages-1?0.4:1 }}>
          <ChevronRight size={15}/>
        </button>
      </div>
    </div>
  )
}
