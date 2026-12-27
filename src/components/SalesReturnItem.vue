<script setup>
import { computed, onMounted, ref } from 'vue'

const url = '/api/sales-returns-items'
const items = ref([])
const options = ref({ sales_returns: [] })
const loading = ref(true)
const saving = ref(false)
const formVisible = ref(false)
const editingId = ref(null)
const error = ref('')
const formError = ref('')
const fieldErrors = ref({})
const pagination = ref({ current_page: 1, last_page: 1 })
const emptyForm = () => ({ sales_return_id: '', shipment_item_id: '', quantity: 1 })
const form = ref(emptyForm())

const selectedReturn = computed(() => options.value.sales_returns.find(
  (salesReturn) => String(salesReturn.id) === String(form.value.sales_return_id)
))
const shipmentItems = computed(() => selectedReturn.value?.shipment?.items || [])

function csrfToken() {
  const tokenCookie = document.cookie.split('; ').find((cookie) => cookie.startsWith('XSRF-TOKEN='))
  return tokenCookie ? decodeURIComponent(tokenCookie.substring('XSRF-TOKEN='.length)) : ''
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
    const [page, itemOptions] = await Promise.all([
      apiRequest(`${url}?page=${pageNumber}`),
      apiRequest(`${url}/options`)
    ])
    items.value = page.data
    pagination.value = page
    options.value = itemOptions
  } catch (requestError) {
    error.value = requestError.message
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  form.value = emptyForm()
  formError.value = ''
  fieldErrors.value = {}
  formVisible.value = true
}

function openEdit(item) {
  editingId.value = item.id
  form.value = {
    sales_return_id: String(item.sales_return_id),
    shipment_item_id: String(item.shipment_item_id),
    quantity: item.quantity
  }
  formError.value = ''
  fieldErrors.value = {}
  formVisible.value = true
}

function closeForm() {
  formVisible.value = false
  form.value = emptyForm()
  editingId.value = null
  formError.value = ''
  fieldErrors.value = {}
}

async function save() {
  saving.value = true
  formError.value = ''
  fieldErrors.value = {}
  try {
    const method = editingId.value ? 'PUT' : 'POST'
    const path = editingId.value ? `${url}/${editingId.value}` : url
    await apiRequest(path, method, form.value)
    closeForm()
    await load(pagination.value.current_page)
  } catch (requestError) {
    formError.value = requestError.message
    fieldErrors.value = requestError.validationErrors || {}
  } finally {
    saving.value = false
  }
}

async function remove(item) {
  if (!window.confirm(`Delete return item for ${item.sales_return?.return_no || 'this return'}?`)) return
  try {
    await apiRequest(`${url}/${item.id}`, 'DELETE')
    await load(pagination.value.current_page)
  } catch (requestError) {
    error.value = requestError.message
  }
}

function productLabel(item) {
  const productName = item.product_variant?.product?.product_name || 'Product'
  const sku = item.product_variant?.sku ? ` (${item.product_variant.sku})` : ''
  return `${productName}${sku} — ${item.shipped_qty} shipped`
}

function statusClass(status) {
  return {
    pending: 'text-bg-warning',
    inspected: 'text-bg-info',
    posted: 'text-bg-success',
    rejected: 'text-bg-secondary'
  }[status] || 'text-bg-light'
}

onMounted(load)
</script>

<template>
  <section class="crud-page">
    <div class="crud-hero mb-4">
      <div>
        <span class="crud-eyebrow">Sales</span>
        <h1 class="mb-1">Sales Return Items</h1>
        <p class="text-muted mb-0">Each row is one returned product line. The parent return date and status are shown alongside it.</p>
      </div>
      <button class="btn btn-primary d-inline-flex align-items-center gap-2" type="button" @click="openCreate">
        <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">add</span>
        Add return item
      </button>
    </div>

    <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

    <div class="card crud-panel">
      <div class="crud-panel-header">
        <div><h2>Return item register</h2><p>{{ items.length }} records on this page</p></div>
        <span class="crud-record-count">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
      </div>
      <div v-if="loading" class="crud-loading">Loading sales return items...</div>
      <div v-else class="table-responsive">
        <table class="table table-hover align-middle crud-table">
          <thead><tr><th>Return</th><th>Return date</th><th>Status</th><th>Shipment</th><th>Product</th><th class="text-end">Quantity</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="item in items" :key="item.id">
              <td class="fw-semibold">{{ item.sales_return?.return_no || `#${item.sales_return_id}` }}</td>
              <td class="text-nowrap">{{ item.sales_return?.return_date?.slice(0, 10) || '—' }}</td>
              <td><span class="badge rounded-pill text-capitalize" :class="statusClass(item.sales_return?.status)">{{ item.sales_return?.status || '—' }}</span></td>
              <td>{{ item.sales_return?.shipment?.shipment_no || '—' }}</td>
              <td>
                <div>{{ item.shipment_item?.product_variant?.product?.product_name || 'Product' }}</div>
                <small class="text-muted">{{ item.shipment_item?.product_variant?.sku || '—' }}</small>
              </td>
              <td class="text-end">{{ item.quantity }} pcs</td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-primary me-2" type="button" @click="openEdit(item)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" type="button" @click="remove(item)">Delete</button>
              </td>
            </tr>
            <tr v-if="items.length === 0"><td colspan="7" class="crud-empty">No sales return items found.</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <nav v-if="pagination.last_page > 1" class="crud-pagination">
      <button class="btn btn-sm btn-outline-secondary" type="button" :disabled="pagination.current_page <= 1" @click="load(pagination.current_page - 1)">Previous</button>
      <span>Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
      <button class="btn btn-sm btn-outline-secondary" type="button" :disabled="pagination.current_page >= pagination.last_page" @click="load(pagination.current_page + 1)">Next</button>
    </nav>

    <div v-if="formVisible" class="modal-backdrop-custom" @click.self="closeForm">
      <section class="return-item-dialog crud-dialog card shadow" role="dialog" aria-modal="true" aria-labelledby="return-item-form-title">
        <div class="card-header d-flex justify-content-between align-items-center">
          <h2 id="return-item-form-title" class="h5 mb-0">{{ editingId ? 'Edit return item' : 'Add return item' }}</h2>
          <button class="btn-close" type="button" aria-label="Close" @click="closeForm"></button>
        </div>
        <form @submit.prevent="save">
          <div class="card-body">
            <div v-if="formError" class="alert alert-danger" role="alert">{{ formError }}</div>
            <div class="mb-3">
              <label class="form-label" for="sales-return-item-return">Sales return</label>
              <select id="sales-return-item-return" v-model="form.sales_return_id" class="form-select" required @change="form.shipment_item_id = ''">
                <option value="">Select sales return</option>
                <option v-for="salesReturn in options.sales_returns" :key="salesReturn.id" :value="String(salesReturn.id)">
                  {{ salesReturn.return_no }} — {{ salesReturn.shipment?.shipment_no }} ({{ salesReturn.status }})
                </option>
              </select>
              <div v-if="fieldErrors.sales_return_id" class="invalid-feedback d-block">{{ fieldErrors.sales_return_id[0] }}</div>
            </div>
            <div class="mb-3">
              <label class="form-label" for="sales-return-item-shipment-line">Shipment product</label>
              <select id="sales-return-item-shipment-line" v-model="form.shipment_item_id" class="form-select" required :disabled="!selectedReturn">
                <option value="">Select product</option>
                <option v-for="shipmentItem in shipmentItems" :key="shipmentItem.id" :value="String(shipmentItem.id)">{{ productLabel(shipmentItem) }}</option>
              </select>
              <div v-if="fieldErrors.shipment_item_id" class="invalid-feedback d-block">{{ fieldErrors.shipment_item_id[0] }}</div>
            </div>
            <div>
              <label class="form-label" for="sales-return-item-quantity">Quantity (pcs)</label>
              <input id="sales-return-item-quantity" v-model.number="form.quantity" class="form-control" type="number" min="1" step="1" required>
              <div v-if="fieldErrors.quantity" class="invalid-feedback d-block">{{ fieldErrors.quantity[0] }}</div>
            </div>
          </div>
          <div class="card-footer d-flex justify-content-end gap-2">
            <button class="btn btn-outline-secondary" type="button" :disabled="saving" @click="closeForm">Cancel</button>
            <button class="btn btn-primary" type="submit" :disabled="saving">{{ saving ? 'Saving...' : 'Save item' }}</button>
          </div>
        </form>
      </section>
    </div>
  </section>
</template>

<style scoped>
.modal-backdrop-custom { background: rgb(20 30 40 / 55%); display: grid; inset: 0; overflow-y: auto; padding: 1rem; place-items: center; position: fixed; z-index: 1050; }
.return-item-dialog { max-height: calc(100vh - 2rem); overflow-y: auto; width: min(100%, 620px); }
</style>
