import { useEffect, useRef, useState } from 'react'
import { BrowserMultiFormatReader } from '@zxing/browser'
import { Camera, CameraOff, CheckCircle2, QrCode, ScanLine, ShieldCheck, IndianRupee, ImageUp } from 'lucide-react'
import { accountApi, transactionApi } from '../services/api'
import { Button, Card, Input, PageHeader, Select, ToastContainer, toast } from '../components/UI'
import styles from './Pay.module.css'

const fmt = n => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })

function accountFromQr(raw) {
  const value = String(raw || '').trim()
  try {
    const url = new URL(value)
    if (url.protocol === 'moneybank:') return { account: url.searchParams.get('account') || '', name: url.searchParams.get('name') || '' }
  } catch { /* A raw account number is also accepted for convenience. */ }
  return /^FT[A-Z0-9]{6,18}$/i.test(value) ? { account: value.toUpperCase(), name: '' } : null
}

export default function PayPage() {
  const videoRef = useRef(null)
  const readerRef = useRef(null)
  const fileInputRef = useRef(null)
  const [accounts, setAccounts] = useState([])
  const [source, setSource] = useState('')
  const [recipient, setRecipient] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [camera, setCamera] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [paying, setPaying] = useState(false)
  const [receipt, setReceipt] = useState(null)

  const readQrImage = async file => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast('Choose an image file containing a QR code', 'error')
      return
    }
    try {
      const reader = new BrowserMultiFormatReader()
      const result = await reader.decodeFromImageUrl(URL.createObjectURL(file))
      const scanned = accountFromQr(result.getText())
      if (!scanned?.account) {
        toast('This image does not contain a Money Bank payment QR code', 'error')
        return
      }
      setRecipient(scanned.account)
      setRecipientName(scanned.name)
      toast('QR image scanned. Review the details before paying.', 'success')
    } catch {
      toast('Could not read a QR code from this image. Try a clearer image.', 'error')
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  useEffect(() => {
    accountApi.getAll().then(({ data }) => {
      const rows = data.data || []
      setAccounts(rows)
      const firstActive = rows.find(a => a.status === 'ACTIVE')
      if (firstActive) setSource(firstActive.accountNumber)
    }).catch(() => toast('Could not load your accounts', 'error'))
  }, [])

  useEffect(() => {
    if (!camera) return undefined
    let cancelled = false
    const reader = new BrowserMultiFormatReader()
    readerRef.current = reader
    setCameraError('')
    reader.decodeFromVideoDevice(undefined, videoRef.current, (result) => {
      if (!result || cancelled) return
      const scanned = accountFromQr(result.getText())
      if (!scanned?.account) {
        setCameraError('That QR code is not a Money Bank payment code. Try another code or enter the account number below.')
        return
      }
      setRecipient(scanned.account)
      setRecipientName(scanned.name)
      setCamera(false)
      toast('Account scanned. Review the details before paying.', 'success')
    }).catch(() => {
      if (!cancelled) setCameraError('Camera access was unavailable. Allow camera permission or enter the account number manually.')
    })
    return () => {
      cancelled = true
      reader.reset()
      readerRef.current = null
    }
  }, [camera])

  const selectedAccount = accounts.find(a => a.accountNumber === source)
  const recipientIsOwn = accounts.some(a => a.accountNumber === recipient)
  const canPay = source && recipient && !recipientIsOwn && amount && Number(amount) >= 1 && selectedAccount?.status === 'ACTIVE'

  const submit = async () => {
    if (!canPay) {
      toast(recipientIsOwn ? 'Choose a different recipient account' : 'Choose a source account and enter a valid payment amount', 'error')
      return
    }
    setPaying(true)
    setReceipt(null)
    try {
      const { data } = await transactionApi.transfer({
        fromAccountNumber: source,
        toAccountNumber: recipient,
        amount: Number(amount),
        description: description || 'QR payment',
      })
      setReceipt(data.data)
      toast('Payment sent successfully', 'success')
      setAmount('')
      setDescription('')
      const refreshed = await accountApi.getAll()
      setAccounts(refreshed.data.data || [])
    } catch (error) {
      toast(error.response?.data?.message || 'Payment could not be completed', 'error')
    } finally { setPaying(false) }
  }

  return (
    <div className={styles.page}>
      <ToastContainer />
      <PageHeader title="Pay" subtitle="Scan a Money Bank QR code or enter an account number to send money securely." />
      <div className={styles.columns}>
        <Card className={styles.payCard}>
          <div className={styles.sectionTitle}><span className={styles.icon}><QrCode size={19}/></span><div><h2>Send a payment</h2><p>Scan the recipient’s account QR code to get started.</p></div></div>
          <div className={styles.scannerWrap}>
            {camera ? <>
              <video ref={videoRef} className={styles.video} muted playsInline />
              <div className={styles.scanFrame}><ScanLine size={30}/></div>
              <button className={styles.cameraButton} onClick={() => setCamera(false)}><CameraOff size={16}/> Stop camera</button>
            </> : <div className={styles.cameraPlaceholder}><div className={styles.cameraIcon}><Camera size={24}/></div><strong>Scan a payment QR</strong><span>Point your camera at a Money Bank account code, or select a QR image.</span><div className={styles.scanActions}><Button onClick={() => setCamera(true)}><Camera size={16}/> Open camera</Button><Button variant="secondary" onClick={() => fileInputRef.current?.click()}><ImageUp size={16}/> Upload QR image</Button></div><input ref={fileInputRef} className={styles.fileInput} type="file" accept="image/*" aria-label="Upload a QR code image" onChange={e => readQrImage(e.target.files?.[0])}/></div>}
          </div>
          {cameraError && <div className={styles.cameraError}>{cameraError}</div>}
          <div className={styles.orRow}><span/>or enter account details<span/></div>
          <Select label="Pay from" value={source} onChange={e => setSource(e.target.value)}>
            <option value="">Select an account</option>
            {accounts.filter(a => a.status === 'ACTIVE').map(a => <option key={a.id} value={a.accountNumber}>{a.accountType} · {a.accountNumber} · {fmt(a.balance)}</option>)}
          </Select>
          <Input label="Recipient account number" placeholder="FT0012345678" value={recipient} onChange={e => { setRecipient(e.target.value.trim().toUpperCase()); setRecipientName('') }} />
          {recipient && <div className={`${styles.recipientState} ${recipientIsOwn ? styles.recipientInvalid : ''}`}><CheckCircle2 size={16}/>{recipientIsOwn ? 'This is one of your own accounts' : recipientName ? `QR for ${recipientName} · verify the account number` : 'Account number entered · confirm it with the recipient'}</div>}
          <Input label="Amount" type="number" min="1" step="0.01" icon={IndianRupee} placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
          <Input label="Note (optional)" placeholder="What is this payment for?" value={description} onChange={e => setDescription(e.target.value)} />
          <Button fullWidth size="lg" loading={paying} disabled={!canPay} onClick={submit}>Pay {amount ? fmt(amount) : '₹0.00'}</Button>
          <div className={styles.secureNote}><ShieldCheck size={15}/> Your payment is processed securely by Money Bank.</div>
        </Card>

        <div className={styles.side}>
          <Card className={styles.tipCard}><div className={styles.tipIcon}><QrCode size={19}/></div><h3>How QR pay works</h3><ol><li>Scan the QR shown on the recipient’s account details.</li><li>Choose which account to pay from and enter an amount.</li><li>Review the account number, then confirm payment.</li></ol></Card>
          {receipt && <Card className={styles.receipt}><div className={styles.receiptCheck}><CheckCircle2 size={22}/></div><h3>Payment complete</h3><strong>{fmt(receipt.amount)}</strong><div className={styles.receiptLine}><span>To account</span><span>{receipt.toAccountNumber}</span></div><div className={styles.receiptLine}><span>Reference</span><span>{receipt.referenceNumber}</span></div><div className={styles.receiptLine}><span>Status</span><span>{receipt.status}</span></div></Card>}
          {selectedAccount && <Card className={styles.balance}><span>Available balance</span><strong>{fmt(selectedAccount.balance)}</strong><small>{selectedAccount.accountNumber}</small></Card>}
        </div>
      </div>
    </div>
  )
}
