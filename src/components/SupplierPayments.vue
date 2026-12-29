<script setup>
import { computed, onMounted, ref } from 'vue'

const url = '/api/supplier-payments'
const payments = ref([])
const options = ref({ purchase_orders: [] })
const loading = ref(true)
const saving = ref(false)
const formVisible = ref(false)
const editingId = ref(null)
const error = ref('')
const formError = ref('')
const fieldErrors = ref({})
const pagination = ref({ current_page: 1, last_page: 1 })
const emptyForm = () => ({
  purchase_order_id: '',
  amount: '',
  payment_date: new Date().toISOString().slice(0, 10),
  method: 'bank',
  reference_no: '',
  remarks: ''
})
const form = ref(emptyForm())

const totalPaid = computed(() => payments.value
  .filter((payment) => payment.status === 'posted')
  .reduce((total, payment) => total + Number(payment.amount || 0), 0))
const postedCount = computed(() => payments.value.filter((payment) => payment.status === 'posted').length)
const cancelledCount = computed(() => payments.value.filter((payment) => payment.status === 'cancelled').length)
const selectedOrder = computed(() => options.value.purchase_orders.find(
  (purchaseOrder) => String(purchaseOrder.id) === String(form.value.purchase_order_id)
))
const paymentLimit = computed(() => {
  const balance = Number(selectedOrder.value?.balance_due || 0)
  const existingPayment = payments.value.find((payment) => payment.id === editingId.value)
  const existingAmount = existingPayment && String(existingPayment.purchase_order_id) === String(form.value.purchase_order_id)
    ? Number(existingPayment.amount)
    : 0

  return balance + existingAmount
})

function csrfToken() {
  const cookie = document.cookie.split('; ').find((item) => item.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.substring('XSRF-TOKEN='.length)) : ''
}

async function apiRequest(path, method = 'GET', body = null) {
  const headers = { Accept: 'application/json' }
  if (body !== null) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') {
    const token = csrfToken()
    if (token) headers['X-XSRF-TOKEN'] = token
  }

  const response = await fetch(path, {
    method,
    headers,
    credentials: 'same-origin',
    body: body === null ? undefined : JSON.stringify(body)
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const requestError = new Error(payload.message || `Request failed (${response.status})`)
    requestError.validationErrors = payload.errors || {}
    throw requestError
  }
  return payload
}

async function load(pageNumber = 1) {
  loading.value = true
  error.value = ''
  try {
    const [page, paymentOptions] = await Promise.all([
      apiRequest(`${url}?page=${pageNumber}`),
      apiRequest(`${url}/options`)
    ])
    payments.value = page.data
    pagination.value = page
    options.value = paymentOptions
  } catch (requestError) {
    error.value = requestError.message
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  form.value = emptyForm()
  fieldErrors.value = {}
  formError.value = ''
  formVisible.value = true
}

function openEdit(payment) {
  editingId.value = payment.id
  form.value = {
    purchase_order_id: String(payment.purchase_order_id),
    amount: Number(payment.amount),
    payment_date: payment.payment_date?.slice(0, 10) || '',
    method: payment.method,
    reference_no: payment.reference_no || '',
    remarks: payment.remarks || ''
  }
  fieldErrors.value = {}
  formError.value = ''
  formVisible.value = true
}

function closeForm() {
  formVisible.value = false
  editingId.value = null
  form.value = emptyForm()
  fieldErrors.value = {}
  formError.value = ''
}

async function save() {
  formError.value = ''
  fieldErrors.value = {}
  saving.value = true
  try {
    const method = editingId.value ? 'PUT' : 'POST'
    const path = editingId.value ? `${url}/${editingId.value}` : url
    await apiRequest(path, method, {
      ...form.value,
      amount: Number(form.value.amount)
    })
    closeForm()
    await load(pagination.value.current_page)
  } catch (requestError) {
    formError.value = requestError.message
    fieldErrors.value = requestError.validationErrors || {}
  } finally {
    saving.value = false
  }
}

async function cancelPayment(payment) {
  if (!window.confirm(`Cancel supplier payment ${payment.payment_no}?`)) return

  error.value = ''
  try {
    await apiRequest(`${url}/${payment.id}`, 'DELETE')
    await load(pagination.value.current_page)
  } catch (requestError) {
    error.value = requestError.message
  }
}

function formatMoney(amount) {
  return Number(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatDate(date) {
  return date ? date.slice(0, 10) : '—'
}

function statusClass(status) {
  return status === 'posted' ? 'text-bg-success' : 'text-bg-secondary'
}

onMounted(() => load())
</script>

<template>
  <section class="crud-page supplier-payments-page">
    <div class="crud-hero mb-4">
      <div>
        <span class="crud-eyebrow">Purchasing / Accounts payable</span>
        <h1 class="mb-1">Supplier Payments</h1>
        <p class="text-muted mb-0">Record payments against purchase orders and keep supplier balances up to date.</p>
      </div>
      <button class="btn btn-primary d-inline-flex align-items-center gap-2" type="button" @click="openCreate">
        <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">add</span>
        Record payment
      </button>
    </div>

    <div v-if="error" class="alert alert-danger d-flex align-items-start gap-2" role="alert">
      <span class="material-symbols-rounded" aria-hidden="true">error</span>{{ error }}
    </div>

    <div class="row g-3 mb-4">
      <div class="col-sm-6 col-xl-4"><article class="card crud-stat-card"><div class="card-body"><span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">payments</span><div><p class="crud-stat-label">Payments (page)</p><p class="crud-stat-value">{{ payments.length }}</p></div></div></article></div>
      <div class="col-sm-6 col-xl-4"><article class="card crud-stat-card"><div class="card-body"><span class="material-symbols-rounded sp-stat-icon-success" aria-hidden="true">account_balance_wallet</span><div><p class="crud-stat-label">Posted amount (page)</p><p class="crud-stat-value">{{ formatMoney(totalPaid) }}</p></div></div></article></div>
      <div class="col-sm-6 col-xl-4"><article class="card crud-stat-card"><div class="card-body"><span class="material-symbols-rounded sp-stat-icon-muted" aria-hidden="true">cancel</span><div><p class="crud-stat-label">Cancelled (page)</p><p class="crud-stat-value">{{ cancelledCount }}</p></div></div></article></div>
    </div>

    <div class="card crud-panel">
      <div class="crud-panel-header">
        <div><h2>Payment register</h2><p>{{ payments.length }} records found · {{ postedCount }} posted</p></div>
        <span class="crud-record-count">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
      </div>
      <div v-if="loading" class="crud-loading d-flex align-items-center justify-content-center gap-2"><span class="spinner-border spinner-border-sm text-primary" role="status"></span>Loading supplier payments...</div>
      <div v-else class="table-responsive">
        <table class="table table-hover align-middle crud-table">
          <thead class="table-light"><tr><th class="ps-4">Payment</th><th>Purchase order / Supplier</th><th>Date</th><th>Method</th><th>Reference</th><th class="text-end">Amount</th><th>Status</th><th class="text-end pe-4">Actions</th></tr></thead>
          <tbody>
            <tr v-for="payment in payments" :key="payment.id">
              <td class="ps-4"><span class="fw-semibold text-dark">{{ payment.payment_no }}</span></td>
              <td><div>{{ payment.purchase_order?.po_no || `#${payment.purchase_order_id}` }}</div><small class="text-muted">{{ payment.purchase_order?.supplier?.company_name || 'Supplier' }}</small></td>
              <td class="text-nowrap">{{ formatDate(payment.payment_date) }}</td>
              <td class="text-capitalize">{{ payment.method }}</td>
              <td>{{ payment.reference_no || '—' }}</td>
              <td class="text-end text-nowrap fw-semibold">{{ formatMoney(payment.amount) }}</td>
              <td><span class="badge rounded-pill text-capitalize" :class="statusClass(payment.status)">{{ payment.status }}</span></td>
              <td class="text-end text-nowrap pe-4">
                <template v-if="payment.status === 'posted'"><button class="btn btn-sm btn-outline-primary me-2" type="button" @click="openEdit(payment)"><span class="material-symbols-rounded crud-table-icon" aria-hidden="true">edit</span>Edit</button><button class="btn btn-sm btn-outline-danger" type="button" @click="cancelPayment(payment)"><span class="material-symbols-rounded crud-table-icon" aria-hidden="true">cancel</span>Cancel</button></template>
                <span v-else class="text-muted small">—</span>
              </td>
            </tr>
            <tr v-if="payments.length === 0"><td colspan="8" class="crud-empty"><span class="material-symbols-rounded sp-empty-icon text-muted" aria-hidden="true">payments</span><p class="fw-semibold mb-1">No supplier payments yet</p><p class="text-muted small mb-3">Record a payment to start tracking purchase-order balances.</p><button class="btn btn-sm btn-outline-primary" type="button" @click="openCreate">Record first payment</button></td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <nav v-if="pagination.last_page > 1" class="crud-pagination"><button class="btn btn-sm btn-outline-secondary" type="button" :disabled="pagination.current_page <= 1" @click="load(pagination.current_page - 1)">Previous</button><span>Page {{ pagination.current_page }} of {{ pagination.last_page }}</span><button class="btn btn-sm btn-outline-secondary" type="button" :disabled="pagination.current_page >= pagination.last_page" @click="load(pagination.current_page + 1)">Next</button></nav>

    <div v-if="formVisible" class="modal-backdrop-custom" @click.self="closeForm">
      <section class="supplier-payment-dialog crud-dialog card shadow" role="dialog" aria-modal="true" aria-labelledby="supplier-payment-form-title">
        <div class="card-header bg-white d-flex justify-content-between align-items-center"><div><h2 id="supplier-payment-form-title" class="h5 mb-1">{{ editingId ? 'Edit supplier payment' : 'Record supplier payment' }}</h2><p class="text-muted small mb-0">The purchase order balance updates when the payment is saved.</p></div><button class="btn-close" type="button" aria-label="Close" @click="closeForm"></button></div>
        <form @submit.prevent="save">
          <div class="card-body">
            <div v-if="formError" class="alert alert-danger" role="alert">{{ formError }}</div>
            <div class="row g-3">
              <div class="col-12"><label class="form-label" for="supplier-payment-order">Purchase order / Supplier</label><select id="supplier-payment-order" v-model="form.purchase_order_id" class="form-select" required><option value="">Select purchase order</option><option v-for="order in options.purchase_orders" :key="order.id" :value="String(order.id)" :disabled="Number(order.balance_due) <= 0 && String(order.id) !== String(editingId ? payments.find((payment) => payment.id === editingId)?.purchase_order_id : '')">{{ order.po_no }} · {{ order.supplier?.company_name || 'Supplier' }} · Due {{ formatMoney(order.balance_due) }}</option></select><div v-if="fieldErrors.purchase_order_id" class="invalid-feedback d-block">{{ fieldErrors.purchase_order_id[0] }}</div><div v-if="selectedOrder" class="form-text">Order total {{ formatMoney(selectedOrder.total_amount) }} · Currently paid {{ formatMoney(selectedOrder.paid_amount) }} · Remaining before this payment {{ formatMoney(paymentLimit) }}</div></div>
              <div class="col-md-6"><label class="form-label" for="supplier-payment-amount">Amount</label><input id="supplier-payment-amount" v-model.number="form.amount" class="form-control" type="number" min="0.01" :max="paymentLimit || undefined" step="0.01" required><div v-if="fieldErrors.amount" class="invalid-feedback d-block">{{ fieldErrors.amount[0] }}</div></div>
              <div class="col-md-6"><label class="form-label" for="supplier-payment-date">Payment date</label><input id="supplier-payment-date" v-model="form.payment_date" class="form-control" type="date" required><div v-if="fieldErrors.payment_date" class="invalid-feedback d-block">{{ fieldErrors.payment_date[0] }}</div></div>
              <div class="col-md-6"><label class="form-label" for="supplier-payment-method">Method</label><select id="supplier-payment-method" v-model="form.method" class="form-select" required><option value="cash">Cash</option><option value="bank">Bank transfer</option><option value="cheque">Cheque</option><option value="mobile">Mobile payment</option></select><div v-if="fieldErrors.method" class="invalid-feedback d-block">{{ fieldErrors.method[0] }}</div></div>
              <div class="col-md-6"><label class="form-label" for="supplier-payment-reference">Reference number</label><input id="supplier-payment-reference" v-model.trim="form.reference_no" class="form-control" maxlength="80" placeholder="Bank transaction / cheque number"><div v-if="fieldErrors.reference_no" class="invalid-feedback d-block">{{ fieldErrors.reference_no[0] }}</div></div>
              <div class="col-12"><label class="form-label" for="supplier-payment-remarks">Remarks</label><textarea id="supplier-payment-remarks" v-model.trim="form.remarks" class="form-control" rows="2" maxlength="255" placeholder="Optional payment note"></textarea><div v-if="fieldErrors.remarks" class="invalid-feedback d-block">{{ fieldErrors.remarks[0] }}</div></div>
            </div>
          </div>
          <div class="card-footer bg-white d-flex justify-content-end gap-2"><button class="btn btn-outline-secondary" type="button" :disabled="saving" @click="closeForm">Cancel</button><button class="btn btn-primary d-inline-flex align-items-center gap-2" type="submit" :disabled="saving || !selectedOrder"><span v-if="saving" class="spinner-border spinner-border-sm" role="status"></span><span v-else class="material-symbols-rounded crud-table-icon" aria-hidden="true">save</span>{{ saving ? 'Saving...' : 'Save payment' }}</button></div>
        </form>
      </section>
    </div>
  </section>
</template>

<style scoped>
.sp-stat-icon-success { background: #e7f8ef; color: #2dce89; }
.sp-stat-icon-muted { background: #f1f2f6; color: #687386; }
.sp-empty-icon { display: block; font-size: 2rem; margin: 0 auto 0.75rem; }
.modal-backdrop-custom { background: rgb(20 30 40 / 55%); display: grid; inset: 0; overflow-y: auto; padding: 1rem; place-items: center; position: fixed; z-index: 1050; }
.supplier-payment-dialog { max-height: calc(100vh - 2rem); overflow-y: auto; width: min(100%, 640px); }
</style>
