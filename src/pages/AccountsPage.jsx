import { useState, useEffect } from 'react'
import QRCode from 'qrcode'
import { Plus, CreditCard, X, QrCode, Download } from 'lucide-react'
import { accountApi } from '../services/api'
import { Card, PageHeader, Button, Badge, Select, Empty, Skeleton, toast, ToastContainer } from '../components/UI'
import styles from './Accounts.module.css'

const fmt = n => '₹' + parseFloat(n||0).toLocaleString('en-IN', { minimumFractionDigits: 2 })

export default function AccountsPage() {
  const [accounts,    setAccounts]    = useState([])
  const [loading,     setLoading]     = useState(true)
  const [showModal,   setShowModal]   = useState(false)
  const [accType,     setAccType]     = useState('SAVINGS')
  const [creating,    setCreating]    = useState(false)
  const [copied,      setCopied]      = useState(null)
  const [qrAccount,   setQrAccount]   = useState(null)
  const [qrImage,     setQrImage]     = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await accountApi.getAll()
      setAccounts(res.data.data || [])
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    let active = true
    if (!qrAccount) { setQrImage(''); return () => { active = false } }
    const qrPayload = new URLSearchParams({ account: qrAccount.accountNumber, name: qrAccount.ownerName || 'Money Bank customer' })
    QRCode.toDataURL(`moneybank://pay?${qrPayload}`, {
      width: 240, margin: 2, color: { dark: '#102a43', light: '#ffffff' }, errorCorrectionLevel: 'M'
    }).then(image => { if (active) setQrImage(image) })
    return () => { active = false }
  }, [qrAccount])

  const createAccount = async () => {
    setCreating(true)
    try {
      await accountApi.create({ accountType: accType })
      toast('Account opened successfully!', 'success')
      setShowModal(false)
      load()
    } catch (e) {
      toast(e.response?.data?.message || 'Failed to create account', 'error')
    } finally { setCreating(false) }
  }

  const copyNum = (num) => {
    navigator.clipboard.writeText(num)
    setCopied(num)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div>
      <ToastContainer />
      <PageHeader
        title="Accounts"
        subtitle="Manage all your bank accounts"
        action={<Button onClick={() => setShowModal(true)}><Plus size={16}/>Open Account</Button>}
      />

      {loading ? (
        <div className={styles.grid}>
          {[1,2,3].map(i => <Skeleton key={i} height={200} radius={14}/>)}
        </div>
      ) : accounts.length === 0 ? (
        <Card><Empty icon={CreditCard} title="No accounts yet" desc="Open your first account to start banking"/></Card>
      ) : (
        <div className={styles.grid}>
          {accounts.map((acc, i) => (
            <Card key={acc.id} className={`${styles.accCard} fade-up`} style={{ animationDelay: `${i*0.07}s` }}>
              <div className={styles.accHeader}>
                <div className={styles.accTypeChip}>{acc.accountType}</div>
                <Badge variant={acc.status === 'ACTIVE' ? 'success' : 'danger'}>{acc.status}</Badge>
              </div>
              <div className={styles.accBalance}>{fmt(acc.balance)}</div>
              <div className={styles.accNumRow}>
                <span className={styles.accNum}>{acc.accountNumber}</span>
                <button className={styles.copyBtn} onClick={() => copyNum(acc.accountNumber)}>
                  {copied === acc.accountNumber ? '✓ Copied' : 'Copy'}
                </button>
              </div>
              {acc.status === 'ACTIVE' && <button className={styles.qrBtn} onClick={() => setQrAccount(acc)}>
                <QrCode size={16}/> Show payment QR
              </button>}
              <div className={styles.accMeta}>
                Opened {new Date(acc.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className={styles.overlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <h2>Open New Account</h2>
              <button onClick={() => setShowModal(false)}><X size={18}/></button>
            </div>
            <Select label="Account Type" value={accType} onChange={e => setAccType(e.target.value)}>
              <option value="SAVINGS">Savings Account</option>
              <option value="CHECKING">Checking Account</option>
              <option value="CURRENT">Current Account</option>
            </Select>
            <div className={styles.modalInfo}>
              {accType === 'SAVINGS'  && '💰 Earn interest on your savings. Best for everyday use.'}
              {accType === 'CHECKING' && '💳 Unlimited transactions. Best for frequent spending.'}
              {accType === 'CURRENT'  && '🏢 High transaction volume. Best for businesses.'}
            </div>
            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button loading={creating} onClick={createAccount}>Open Account</Button>
            </div>
          </div>
        </div>
      )}

      {qrAccount && (
        <div className={styles.overlay} onClick={() => setQrAccount(null)}>
          <div className={styles.qrModal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <div><h2>Receive money</h2><span className={styles.qrAccount}>{qrAccount.accountType} · {qrAccount.accountNumber}</span></div>
              <button aria-label="Close" onClick={() => setQrAccount(null)}><X size={18}/></button>
            </div>
            <p className={styles.qrHint}>Let someone scan this code to pay into this account.</p>
            {qrImage ? <img className={styles.qrImage} src={qrImage} alt={`Payment QR for ${qrAccount.accountNumber}`} /> : <Skeleton height={240} radius={14}/>}
            {qrImage && <a className={styles.qrDownload} href={qrImage} download={`money-bank-${qrAccount.accountNumber}-qr.png`}>
              <Download size={16}/> Download QR
            </a>}
          </div>
        </div>
      )}
    </div>
  )
}
