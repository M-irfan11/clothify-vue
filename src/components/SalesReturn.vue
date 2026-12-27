<script setup>
import { computed, onMounted, ref } from 'vue'

const url = '/api/sales-returns'

const returns = ref([])
const options = ref({ shipments: [] })
const error = ref('')
const formError = ref('')
const fieldErrors = ref({})
const loading = ref(true)
const saving = ref(false)
const formVisible = ref(false)
const pagination = ref({ current_page: 1, last_page: 1 })
const emptyForm = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return { shipment_id: '', return_date: `${year}-${month}-${day}`, reason: '', items: [] }
}
const form = ref(emptyForm())

const pendingCount = computed(() => returns.value.filter((item) => item.status === 'pending').length)
const postedCount = computed(() => returns.value.filter((item) => item.status === 'posted').length)
const rejectedCount = computed(() => returns.value.filter((item) => item.status === 'rejected').length)
const selectedReturnItems = computed(() => form.value.items.filter((item) => item.selected && Number(item.quantity) > 0))
const selectedShipment = computed(() => options.value.shipments.find(
  (shipment) => String(shipment.id) === String(form.value.shipment_id)
))

function csrfToken() {
  const tokenCookie = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith('XSRF-TOKEN='))

  return tokenCookie ? decodeURIComponent(tokenCookie.substring('XSRF-TOKEN='.length)) : ''
}

async function apiRequest(path, method = 'GET', body = null) {
  const headers = { Accept: 'application/json' }

  if (body !== null) {
    headers['Content-Type'] = 'application/json'
  }

  if (method !== 'GET') {
    const token = csrfToken()
    if (token) {
      headers['X-XSRF-TOKEN'] = token
    }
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
  try {
    const [page, returnOptions] = await Promise.all([
      apiRequest(`${url}?page=${pageNumber}`),
      apiRequest(`${url}/options`)
    ])
    returns.value = page.data
    pagination.value = page
    options.value = returnOptions
  } catch (requestError) {
    error.value = requestError.message
  } finally {
    loading.value = false
  }
}

function openForm() {
  error.value = ''
  formError.value = ''
  fieldErrors.value = {}
  formVisible.value = true
}

function closeForm() {
  formVisible.value = false
  formError.value = ''
  fieldErrors.value = {}
  form.value = emptyForm()
}

function updateSelectedShipment(event) {
  formError.value = ''
  fieldErrors.value = {}
  const shipmentId = event.target.value
  const shipment = options.value.shipments.find((item) => String(item.id) === String(shipmentId))

  form.value.shipment_id = shipmentId
  form.value.items = (shipment?.items || []).map((item) => ({
    ...item,
    shipment_item_id: item.id,
    quantity: 0,
    selected: false
  }))
}

function toggleReturnItem(item) {
  item.quantity = item.selected ? 1 : 0
  fieldErrors.value = {}
}

async function save() {
  formError.value = ''
  fieldErrors.value = {}
  saving.value = true
  try {
    await apiRequest(url, 'POST', {
      ...form.value,
      items: selectedReturnItems.value.map(({ shipment_item_id, quantity }) => ({
        shipment_item_id,
        quantity
      }))
    })
    closeForm()
    await load()
  } catch (requestError) {
    formError.value = requestError.message
    fieldErrors.value = requestError.validationErrors || {}
  } finally {
    saving.value = false
  }
}

async function remove(item) {
  if (!window.confirm(`Delete sales return ${item.return_no}?`)) {
    return
  }

  error.value = ''
  try {
    await apiRequest(`${url}/${item.id}`, 'DELETE')
    await load(pagination.value.current_page)
  } catch (requestError) {
    error.value = requestError.message
  }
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
  <section class="crud-page sales-returns-page">
    <div class="crud-hero mb-4">
      <div>
        <span class="crud-eyebrow">Sales</span>
        <h1 class="mb-1">Sales Returns</h1>
        <p class="text-muted mb-0">Manage shipment-level return records, dates, reasons, and overall status. Product lines are managed in Sales Return Items.</p>
      </div>
      <button class="btn btn-primary d-inline-flex align-items-center gap-2" type="button" @click="openForm">
        <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">add</span>
        Record return
      </button>
    </div>

    <div v-if="error" class="alert alert-danger d-flex align-items-start gap-2" role="alert">
      <span class="material-symbols-rounded sr-alert-icon" aria-hidden="true">error</span>
      <span>{{ error }}</span>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="crud-stat-icon material-symbols-rounded" aria-hidden="true">assignment_return</span>
            <div>
              <p class="crud-stat-label">Returns (page)</p>
              <p class="crud-stat-value">{{ returns.length }}</p>
            </div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="crud-stat-icon sr-stat-icon-warning material-symbols-rounded" aria-hidden="true">pending_actions</span>
            <div>
              <p class="crud-stat-label">Pending (page)</p>
              <p class="crud-stat-value">{{ pendingCount }}</p>
            </div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="crud-stat-icon sr-stat-icon-success material-symbols-rounded" aria-hidden="true">task_alt</span>
            <div>
              <p class="crud-stat-label">Posted (page)</p>
              <p class="crud-stat-value">{{ postedCount }}</p>
            </div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="crud-stat-icon material-symbols-rounded" aria-hidden="true">block</span>
            <div>
              <p class="crud-stat-label">Rejected (page)</p>
              <p class="crud-stat-value">{{ rejectedCount }}</p>
            </div>
          </div>
        </article>
      </div>
    </div>

    <div class="card crud-panel">
      <div class="crud-panel-header">
        <div>
          <h2>Return register</h2>
          <p>{{ returns.length }} records found</p>
        </div>
        <span class="crud-record-count">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
      </div>
      <div v-if="loading" class="crud-loading d-flex align-items-center justify-content-center gap-2">
        <span class="spinner-border spinner-border-sm text-primary" role="status" aria-hidden="true"></span>
        Loading sales returns...
      </div>
      <div v-else class="table-responsive">
        <table class="table table-hover align-middle crud-table">
          <thead class="table-light">
            <tr>
              <th class="ps-4">Return</th>
              <th>Shipment</th>
              <th>Warehouse</th>
              <th>Date</th>
              <th>Product summary</th>
              <th>Reason</th>
              <th>Status</th>
              <th class="text-end pe-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in returns" :key="item.id">
              <td class="ps-4">
                <span class="fw-semibold text-dark">{{ item.return_no }}</span>
              </td>
              <td>
                <div>{{ item.shipment?.shipment_no || `#${item.shipment_id}` }}</div>
                <small v-if="item.shipment?.sales_order" class="text-muted">
                  {{ item.shipment.sales_order.order_no }}
                </small>
              </td>
              <td>{{ item.warehouse?.warehouse_name || `#${item.warehouse_id}` }}</td>
              <td class="text-nowrap">{{ item.return_date?.slice(0, 10) }}</td>
              <td>
                <div v-for="returnItem in item.items" :key="returnItem.id" class="small">
                  <span>{{ returnItem.shipment_item?.product_variant?.product?.product_name || 'Product' }}</span>
                  <span class="text-muted">
                    · {{ returnItem.shipment_item?.product_variant?.sku || '—' }} × {{ returnItem.quantity }}
                  </span>
                </div>
              </td>
              <td class="text-truncate sr-reason-cell" :title="item.reason">{{ item.reason }}</td>
              <td>
                <span class="badge rounded-pill text-capitalize" :class="statusClass(item.status)">
                  {{ item.status }}
                </span>
              </td>
              <td class="text-end text-nowrap pe-4">
                <button
                  v-if="item.status === 'pending'"
                  class="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                  type="button"
                  :aria-label="`Delete ${item.return_no}`"
                  :title="`Delete ${item.return_no}`"
                  @click="remove(item)"
                >
                  <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">delete</span>
                  Delete
                </button>
                <span v-else class="text-muted small">—</span>
              </td>
            </tr>
            <tr v-if="returns.length === 0">
              <td colspan="8" class="crud-empty">
                <span class="material-symbols-rounded sr-empty-icon text-muted" aria-hidden="true">inventory</span>
                <p class="fw-semibold mb-1">No sales returns yet</p>
                <p class="text-muted small mb-3">Create a return to start tracking returned shipments.</p>
                <button class="btn btn-sm btn-outline-primary" type="button" @click="openForm">
                  Record first return
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <nav v-if="pagination.last_page > 1" class="crud-pagination">
      <button
        class="btn btn-sm btn-outline-secondary"
        type="button"
        :disabled="pagination.current_page <= 1"
        @click="load(pagination.current_page - 1)"
      >
        Previous
      </button>
      <span>Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
      <button
        class="btn btn-sm btn-outline-secondary"
        type="button"
        :disabled="pagination.current_page >= pagination.last_page"
        @click="load(pagination.current_page + 1)"
      >
        Next
      </button>
    </nav>

    <div v-if="formVisible" class="modal-backdrop-custom" @click.self="closeForm">
      <section class="sales-return-dialog crud-dialog card shadow" role="dialog" aria-modal="true" aria-labelledby="sales-return-form-title">
        <div class="card-header bg-white d-flex justify-content-between align-items-center">
          <div>
            <h2 id="sales-return-form-title" class="h5 mb-1">Record sales return</h2>
            <p class="text-muted small mb-0">Add the shipment details and reason for return.</p>
          </div>
          <button class="btn-close" type="button" aria-label="Close" @click="closeForm"></button>
        </div>
        <form @submit.prevent="save">
          <div class="card-body">
            <div v-if="formError" class="alert alert-danger" role="alert">
              {{ formError }}
            </div>
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label" for="sales-return-shipment">Shipment / sales order</label>
                <select
                  id="sales-return-shipment"
                  v-model="form.shipment_id"
                  class="form-select"
                  required
                  :disabled="options.shipments.length === 0"
                  @change="updateSelectedShipment"
                >
                  <option value="">
                    {{ options.shipments.length ? 'Select a shipped sales order' : 'No eligible shipments available' }}
                  </option>
                  <option v-for="shipment in options.shipments" :key="shipment.id" :value="String(shipment.id)">
                    {{ shipment.shipment_no }} · {{ shipment.sales_order?.order_no }}
                    <template v-if="shipment.sales_order?.customer">
                      · {{ shipment.sales_order.customer.customer_name }}
                    </template>
                  </option>
                </select>
                <div v-if="fieldErrors.shipment_id" class="invalid-feedback d-block">
                  {{ fieldErrors.shipment_id[0] }}
                </div>
              </div>
              <div class="col-md-6">
                <label class="form-label" for="sales-return-warehouse">Return warehouse</label>
                <input
                  id="sales-return-warehouse"
                  class="form-control"
                  type="text"
                  :value="selectedShipment?.sales_order?.warehouse?.warehouse_name || ''"
                  placeholder="Automatically selected from sales order"
                  readonly
                  required
                >
                <div class="form-text">Automatically assigned from the selected sales order.</div>
              </div>
              <div class="col-12">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <label class="form-label mb-0">Products to return</label>
                  <span v-if="selectedReturnItems.length" class="badge rounded-pill text-bg-primary">
                    {{ selectedReturnItems.length }} selected
                  </span>
                </div>
                <p class="form-text mt-0">
                  Choose specific products and quantities. You can create another return for the remaining items later.
                </p>
                <div v-if="!selectedShipment" class="rounded border bg-light p-3 text-muted small">
                  Select a shipment to see its returnable products.
                </div>
                <div v-else-if="!form.items.length" class="rounded border bg-light p-3 text-muted small">
                  This shipment has no remaining quantities available for return.
                </div>
                <div v-else class="table-responsive border rounded">
                  <table class="table table-sm align-middle mb-0">
                    <thead class="table-light">
                      <tr>
                        <th>Product</th>
                        <th class="text-end">Available</th>
                        <th class="text-end" style="width: 9rem">Return qty</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(shipmentItem, index) in form.items" :key="shipmentItem.id">
                        <td>
                          <div class="form-check">
                            <input
                              :id="`sales-return-item-${shipmentItem.id}`"
                              v-model="shipmentItem.selected"
                              class="form-check-input"
                              type="checkbox"
                              @change="toggleReturnItem(shipmentItem)"
                            >
                            <label class="form-check-label" :for="`sales-return-item-${shipmentItem.id}`">
                              {{ shipmentItem.product_variant?.product?.product_name || 'Product' }}
                            </label>
                          </div>
                          <small class="text-muted ms-4">
                            {{ shipmentItem.product_variant?.sku || '—' }}
                            <span v-if="shipmentItem.product_variant?.size">· {{ shipmentItem.product_variant.size }}</span>
                            <span v-if="shipmentItem.product_variant?.color">· {{ shipmentItem.product_variant.color }}</span>
                          </small>
                          <div
                            v-if="fieldErrors[`items.${index}.quantity`]"
                            class="invalid-feedback d-block ms-4"
                          >
                            {{ fieldErrors[`items.${index}.quantity`][0] }}
                          </div>
                        </td>
                        <td class="text-end text-nowrap">{{ shipmentItem.available_quantity }} pcs</td>
                        <td>
                          <input
                            v-model.number="shipmentItem.quantity"
                            class="form-control form-control-sm text-end"
                            type="number"
                            min="1"
                            :max="shipmentItem.available_quantity"
                            step="1"
                            :disabled="!shipmentItem.selected"
                            :required="shipmentItem.selected"
                            :aria-label="`Quantity to return for ${shipmentItem.product_variant?.product?.product_name || 'product'}`"
                          >
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div v-if="fieldErrors.items" class="invalid-feedback d-block">
                  {{ fieldErrors.items[0] }}
                </div>
              </div>
              <div class="col-md-6">
                <label class="form-label" for="sales-return-date">Return date</label>
                <input
                  id="sales-return-date"
                  v-model="form.return_date"
                  class="form-control"
                  type="date"
                  required
                >
                <div v-if="fieldErrors.return_date" class="invalid-feedback d-block">
                  {{ fieldErrors.return_date[0] }}
                </div>
              </div>
              <div class="col-12">
                <label class="form-label" for="sales-return-reason">Reason for return</label>
                <textarea
                  id="sales-return-reason"
                  v-model.trim="form.reason"
                  class="form-control"
                  rows="3"
                  maxlength="255"
                  placeholder="Describe why the shipment is being returned"
                  required
                ></textarea>
                <div class="form-text text-end">{{ form.reason.length }}/255</div>
                <div v-if="fieldErrors.reason" class="invalid-feedback d-block">
                  {{ fieldErrors.reason[0] }}
                </div>
              </div>
            </div>
          </div>
          <div class="card-footer bg-white d-flex justify-content-end gap-2">
            <button class="btn btn-outline-secondary" type="button" :disabled="saving" @click="closeForm">
              Cancel
            </button>
            <button
              class="btn btn-primary d-inline-flex align-items-center gap-2"
              type="submit"
              :disabled="saving || selectedReturnItems.length === 0"
            >
              <span v-if="saving" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
              <span v-else class="material-symbols-rounded sr-button-icon" aria-hidden="true">save</span>
              {{ saving ? 'Saving...' : 'Save return' }}
            </button>
          </div>
        </form>
      </section>
    </div>
  </section>
</template>

<style scoped>
.sr-alert-icon {
  font-size: 1.25rem;
}

.sr-stat-icon-warning {
  background: #fff3dc;
  color: #fb6340;
}

.sr-stat-icon-success {
  background: #e7f8ef;
  color: #2dce89;
}

.sr-reason-cell {
  max-width: 16rem;
}

.sr-empty-icon {
  display: block;
  font-size: 2rem;
  margin: 0 auto 0.75rem;
}

.modal-backdrop-custom {
  background: rgb(20 30 40 / 55%);
  display: grid;
  inset: 0;
  overflow-y: auto;
  padding: 1rem;
  place-items: center;
  position: fixed;
  z-index: 1050;
}

.sales-return-dialog {
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
  width: min(100%, 760px);
}
</style>
