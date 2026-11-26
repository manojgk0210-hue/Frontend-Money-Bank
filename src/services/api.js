import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────────────────────────────────
export const authApi = {
  register:      data => api.post('/auth/register', data),
  registerAdmin: data => api.post('/auth/register/admin', data),
  login:         data => api.post('/auth/login', data),
}

// ── Accounts ──────────────────────────────────────────────────────────────
export const accountApi = {
  create:  data          => api.post('/accounts', data),
  getAll:  ()            => api.get('/accounts'),
  getOne:  accountNumber => api.get(`/accounts/${accountNumber}`),
}

// ── Transactions ──────────────────────────────────────────────────────────
export const transactionApi = {
  deposit:  data => api.post('/transactions/deposit', data),
  withdraw: data => api.post('/transactions/withdraw', data),
  transfer: data => api.post('/transactions/transfer', data),
  history:  (accountNumber, page = 0, size = 20) =>
    api.get(`/transactions/history/${accountNumber}?page=${page}&size=${size}`),
}

// ── Admin ─────────────────────────────────────────────────────────────────
export const adminApi = {
  getStats:            ()                      => api.get('/admin/stats'),
  getAllUsers:          (page=0, size=20)       => api.get(`/admin/users?page=${page}&size=${size}`),
  getUser:             (id)                    => api.get(`/admin/users/${id}`),
  getUserAccounts:     (id)                    => api.get(`/admin/users/${id}/accounts`),
  updateUserRole:      (id, role)              => api.patch(`/admin/users/${id}/role`, { role }),
  deleteUser:          (id)                    => api.delete(`/admin/users/${id}`),
  getAllAccounts:       (page=0, size=20)       => api.get(`/admin/accounts?page=${page}&size=${size}`),
  updateAccountStatus: (accountNumber, status) =>
    api.patch(`/admin/accounts/${accountNumber}/status`, { status }),
  fundAccount:         (data)                  => api.post('/admin/accounts/fund', data),
  getAllTransactions:   (page=0, size=20)       => api.get(`/admin/transactions?page=${page}&size=${size}`),
}

export default api
