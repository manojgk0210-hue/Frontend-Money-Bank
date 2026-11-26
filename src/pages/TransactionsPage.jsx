import { useState, useEffect } from 'react'
import { History, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { accountApi, transactionApi } from '../services/api'
import { Card, PageHeader, Badge, Select, Empty, Skeleton, ToastContainer } from '../components/UI'
import styles from './Transactions.module.css'

const fmt = n => '₹' + parseFloat(n||0).toLocaleString('en-IN', { minimumFractionDigits: 2 })

const TX_ICONS = {
  DEPOSIT:    { Icon: ArrowDownLeft,  cls: 'credit' },
  WITHDRAWAL: { Icon: ArrowUpRight,   cls: 'debit'  },
  TRANSFER:   { Icon: ArrowLeftRight, cls: 'transfer'},
}

const STATUS_VARIANT = { COMPLETED: 'success', PENDING: 'warning', FAILED: 'danger' }

export default function TransactionsPage() {
  const [accounts,  setAccounts]  = useState([])
  const [selAcc,    setSelAcc]    = useState('')
  const [txs,       setTxs]       = useState([])
  const [total,     setTotal]     = useState(0)
  const [page,      setPage]      = useState(0)
  const [loading,   setLoading]   = useState(false)
  const [accsReady, setAccsReady] = useState(false)
  const [search,    setSearch]    = useState('')

  const PAGE_SIZE = 15

  useEffect(() => {
    accountApi.getAll().then(res => {
      const accs = res.data.data || []
      setAccounts(accs)
      if (accs.length > 0) setSelAcc(accs[0].accountNumber)
    }).finally(() => setAccsReady(true))
  }, [])

  useEffect(() => {
    if (!selAcc) return
    const load = async () => {
      setLoading(true)
      try {
        const res = await transactionApi.history(selAcc, page, PAGE_SIZE)
        const d = res.data.data
        setTxs(d?.content || [])
        setTotal(d?.totalElements || 0)
      } finally { setLoading(false) }
    }
    load()
  }, [selAcc, page])

  const filtered = txs.filter(t =>
    !search ||
    t.referenceNumber.toLowerCase().includes(search.toLowerCase()) ||
    t.type.toLowerCase().includes(search.toLowerCase()) ||
    (t.description || '').toLowerCase().includes(search.toLowerCase())
  )

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div>
      <ToastContainer />
      <PageHeader title="Transactions" subtitle="Full history of all your account activity"/>

      {/* Filters */}
      <div className={styles.filters}>
        <Select
          value={selAcc}
          onChange={e => { setSelAcc(e.target.value); setPage(0) }}
          className={styles.accSelect}
        >
          {accounts.map(a => (
            <option key={a.id} value={a.accountNumber}>
              {a.accountNumber} ({a.accountType})
            </option>
          ))}
        </Select>

        <div className={styles.searchWrap}>
          <Search size={15} className={styles.searchIcon}/>
          <input
            className={styles.searchInput}
            placeholder="Search by reference, type..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card className={styles.tableCard}>
        {/* Header */}
        <div className={styles.tableHeader}>
          <span>Transaction</span>
          <span>Date</span>
          <span>Amount</span>
          <span>Balance After</span>
          <span>Status</span>
        </div>

        {loading ? (
          <div className={styles.loadingRows}>
            {[1,2,3,4,5].map(i => <Skeleton key={i} height={58} radius={8}/>)}
          </div>
        ) : filtered.length === 0 ? (
          <Empty icon={History} title="No transactions found" desc="Try changing your account or search term"/>
        ) : filtered.map((tx, i) => {
          const isCredit = tx.toAccountNumber === selAcc
          const meta = TX_ICONS[tx.type] || TX_ICONS.TRANSFER
          return (
            <div key={tx.id} className={`${styles.row} fade-in`} style={{ animationDelay: `${i*0.03}s` }}>
              <div className={styles.rowMain}>
                <div className={`${styles.rowIcon} ${styles[`rowIcon_${meta.cls}`]}`}>
                  <meta.Icon size={15}/>
                </div>
                <div>
                  <div className={styles.rowType}>{tx.type}</div>
                  <div className={styles.rowRef}>
                    {tx.referenceNumber}
                    {tx.description && <span className={styles.rowDesc}> · {tx.description}</span>}
                  </div>
                </div>
              </div>
              <span className={styles.rowDate}>
                {new Date(tx.createdAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}
              </span>
              <span className={`${styles.rowAmount} ${isCredit ? styles.rowAmountCredit : styles.rowAmountDebit}`}>
                {isCredit ? '+' : '-'}{fmt(tx.amount)}
              </span>
              <span className={styles.rowBalance}>{tx.balanceAfter ? fmt(tx.balanceAfter) : '—'}</span>
              <div>
                <Badge variant={STATUS_VARIANT[tx.status] || 'default'}>{tx.status}</Badge>
              </div>
            </div>
          )
        })}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <span className={styles.paginationInfo}>{total} transactions</span>
            <div className={styles.paginationBtns}>
              <button disabled={page === 0} onClick={() => setPage(p => p-1)}>
                <ChevronLeft size={16}/>
              </button>
              <span>Page {page+1} of {totalPages}</span>
              <button disabled={page >= totalPages-1} onClick={() => setPage(p => p+1)}>
                <ChevronRight size={16}/>
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
