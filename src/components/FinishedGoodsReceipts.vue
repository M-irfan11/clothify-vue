<template>
  <section class="crud-page">
    <div class="crud-hero mb-4">
      <div>
        <span class="crud-eyebrow">Inventory</span>
        <h1 class="mb-1">Finished Goods Receipts</h1>
        <p class="text-muted mb-0">Receive quality-approved production into finished-goods inventory.</p>
      </div>
      <button class="btn btn-primary d-inline-flex align-items-center gap-2" type="button" @click="startCreate">
        <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">add</span>
        New receipt
      </button>
    </div>

    <div v-if="notice" class="alert" :class="noticeType === 'error' ? 'alert-danger' : 'alert-success'" role="alert">
      {{ notice }}
    </div>

    <div class="row g-3 mb-4">
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">receipt_long</span>
            <div><p class="crud-stat-label">Receipts (page)</p><p class="crud-stat-value">{{ receipts.length }}</p></div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">task_alt</span>
            <div><p class="crud-stat-label">Posted (page)</p><p class="crud-stat-value">{{ receiptCountByStatus('posted') }}</p></div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">draft</span>
            <div><p class="crud-stat-label">Drafts (page)</p><p class="crud-stat-value">{{ receiptCountByStatus('draft') }}</p></div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">inventory_2</span>
            <div><p class="crud-stat-label">Units (page)</p><p class="crud-stat-value">{{ totalReceivedQuantity.toLocaleString() }}</p></div>
          </div>
        </article>
      </div>
    </div>

    <div class="card crud-panel">
      <div class="crud-panel-header">
        <div>
          <h2>Receipt list</h2>
          <p>{{ receipts.length }} records found</p>
        </div>
        <span class="crud-record-count">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
      </div>
      <div v-if="loading" class="crud-loading">Loading receipts...</div>
      <div v-else class="table-responsive">
      <table class="table table-hover align-middle crud-table">
        <thead class="table-light">
          <tr>
            <th>Receipt</th>
            <th>Production order</th>
            <th>Final QC</th>
            <th>Warehouse</th>
            <th>Variant</th>
            <th class="text-end">Qty</th>
            <th>Status</th>
            <th>Received by</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="receipt in receipts" :key="receipt.id">
            <td class="ps-4 fw-semibold">{{ receipt.receipt_no }}</td>
            <td>{{ receipt.production_order?.production_no || '—' }}</td>
            <td>{{ receipt.quality_inspection?.inspection_no || '—' }}</td>
            <td>{{ receipt.warehouse?.warehouse_name || '—' }}</td>
            <td>{{ receipt.product_variant?.sku || '—' }}</td>
            <td class="text-end">{{ receipt.quantity }}</td>
            <td>
              <span class="badge" :class="statusClass(receipt.status)">
                {{ receipt.status }}
              </span>
            </td>
            <td>{{ receipt.receiver?.name || '—' }}</td>
            <td class="text-end text-nowrap pe-4">
              <button class="btn btn-sm btn-outline-primary me-2" type="button" :aria-label="`Edit ${receipt.receipt_no}`" @click="startEdit(receipt)">
                <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">edit</span>
                Edit
              </button>
              <button class="btn btn-sm btn-outline-danger" type="button" :aria-label="`Delete ${receipt.receipt_no}`" @click="removeReceipt(receipt)">
                <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">delete</span>
                Delete
              </button>
            </td>
          </tr>
          <tr v-if="receipts.length === 0">
            <td colspan="9" class="crud-empty">No receipts found.</td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>

    <nav v-if="pagination.last_page > 1" class="crud-pagination">
      <button
        class="btn btn-outline-secondary btn-sm"
        type="button"
        :disabled="pagination.current_page <= 1"
        @click="loadReceipts(pagination.current_page - 1)"
      >
        Previous
      </button>
      <span class="text-muted small">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
      <button
        class="btn btn-outline-secondary btn-sm"
        type="button"
        :disabled="pagination.current_page >= pagination.last_page"
        @click="loadReceipts(pagination.current_page + 1)"
      >
        Next
      </button>
    </nav>

    <div v-if="formVisible" class="modal-backdrop-custom" @click.self="closeForm">
      <section class="receipt-dialog crud-dialog card shadow" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div class="card-header d-flex justify-content-between align-items-center">
          <h2 id="form-title" class="h5 mb-0">{{ editingId ? 'Edit receipt' : 'New receipt' }}</h2>
          <button class="btn-close" type="button" aria-label="Close" @click="closeForm"></button>
        </div>
        <form @submit.prevent="saveReceipt">
          <div class="card-body">
            <div v-if="formError" class="alert alert-danger">{{ formError }}</div>
            <div v-if="Object.keys(fieldErrors).length" class="alert alert-danger">
              <ul class="mb-0">
                <li v-for="(messages, field) in fieldErrors" :key="field">
                  {{ messages[0] }}
                </li>
              </ul>
            </div>

            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label" for="receipt-no">Receipt number</label>
                <input id="receipt-no" v-model.trim="form.receipt_no" class="form-control" maxlength="30" required>
              </div>
              <div class="col-md-6">
                <label class="form-label" for="receipt-status">Status</label>
                <select id="receipt-status" v-model="form.status" class="form-select" required>
                  <option value="draft">Draft</option>
                  <option value="posted">Posted (updates stock)</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label" for="production-order">Production order</label>
                <select id="production-order" v-model="form.production_order_id" class="form-select" required @change="syncVariant">
                  <option value="">Select production order</option>
                  <option
                    v-for="order in options.production_orders"
                    :key="order.id"
                    :value="String(order.id)"
                  >
                    {{ order.production_no }} — {{ order.produced_qty }} pcs produced
                  </option>
                </select>
                <small v-if="selectedOrder && Number(selectedOrder.produced_qty) < 1" class="text-warning d-block mt-1">
                  No production output is recorded for this order yet.
                </small>
              </div>
              <div class="col-md-6">
                <label class="form-label" for="product-variant">Product variant</label>
                <select id="product-variant" v-model="form.product_variant_id" class="form-select" required @change="form.quality_inspection_id = ''">
                  <option value="">Select variant</option>
                  <option v-for="variant in availableVariants" :key="variant.id" :value="String(variant.id)">
                    {{ variant.sku }} — {{ variant.product?.product_name || '' }}
                  </option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label" for="quality-inspection">Final quality inspection</label>
                <select
                  id="quality-inspection"
                  v-model="form.quality_inspection_id"
                  class="form-select"
                  required
                  @change="syncQuantityToAvailable"
                >
                  <option value="">
                    {{ !form.production_order_id ? 'Select production order first' : availableInspections.length ? 'Select final QC' : 'No passed final QC for this order and variant' }}
                  </option>
                  <option v-for="inspection in availableInspections" :key="inspection.id" :value="String(inspection.id)">
                    {{ inspection.inspection_no }} (passed: {{ inspection.passed_qty }})
                  </option>
                </select>
              </div>
              <small v-if="selectedInspection" class="col-12 text-muted">
                {{ availableReceiptQuantity }} pcs remaining for this production order and final QC.
              </small>
              <div class="col-md-6">
                <label class="form-label" for="receipt-warehouse">Finished-goods warehouse</label>
                <select id="receipt-warehouse" v-model="form.warehouse_id" class="form-select" required>
                  <option value="">Select warehouse</option>
                  <option v-for="warehouse in options.warehouses" :key="warehouse.id" :value="String(warehouse.id)">
                    {{ warehouse.warehouse_name }}
                  </option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label" for="receipt-quantity">Quantity (pcs)</label>
                <input
                  id="receipt-quantity"
                  v-model.number="form.quantity"
                  class="form-control"
                  type="number"
                  min="1"
                  :max="selectedInspection ? availableReceiptQuantity : undefined"
                  step="1"
                  required
                >
              </div>
              <div class="col-md-6">
                <label class="form-label" for="receipt-cost">Unit cost</label>
                <input id="receipt-cost" v-model="form.unit_cost" class="form-control" type="number" min="0" step="0.01">
              </div>
              <div class="col-12">
                <label class="form-label" for="receipt-remarks">Remarks</label>
                <textarea id="receipt-remarks" v-model.trim="form.remarks" class="form-control" rows="2" maxlength="255"></textarea>
              </div>
            </div>
          </div>
          <div class="card-footer d-flex justify-content-end gap-2">
            <button class="btn btn-outline-secondary" type="button" @click="closeForm">Cancel</button>
            <button class="btn btn-primary" type="submit" :disabled="saving">
              {{ saving ? 'Saving...' : 'Save receipt' }}
            </button>
          </div>
        </form>
      </section>
    </div>
  </section>
</template>

<script>
const emptyForm = () => ({
  receipt_no: '',
  production_order_id: '',
  quality_inspection_id: '',
  warehouse_id: '',
  product_variant_id: '',
  quantity: 1,
  unit_cost: '',
  status: 'draft',
  remarks: ''
})

function csrfToken() {
  const tokenCookie = document.cookie
    .split('; ')
    .find(cookie => cookie.startsWith('XSRF-TOKEN='))

  return tokenCookie ? decodeURIComponent(tokenCookie.substring('XSRF-TOKEN='.length)) : ''
}

async function apiRequest(url, method = 'GET', body = null) {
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

  const response = await fetch(url, {
    method,
    headers,
    credentials: 'same-origin',
    body: body === null ? undefined : JSON.stringify(body)
  })
  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(payload.message || `Request failed (${response.status})`)
    error.status = response.status
    error.validationErrors = payload.errors || {}
    throw error
  }

  return payload
}

export default {
  name: 'FinishedGoodsReceipts',
  data() {
    return {
      receipts: [],
      options: {
        production_orders: [],
        quality_inspections: [],
        warehouses: [],
        product_variants: []
      },
      pagination: {
        current_page: 1,
        last_page: 1
      },
      form: emptyForm(),
      editingId: null,
      editingReceipt: null,
      formVisible: false,
      loading: false,
      saving: false,
      fieldErrors: {},
      formError: '',
      notice: '',
      noticeType: 'success'
    }
  },
  computed: {
    totalReceivedQuantity() {
      return this.receipts.reduce((total, receipt) => total + Number(receipt.quantity || 0), 0)
    },
    selectedOrder() {
      return this.options.production_orders.find(
        order => String(order.id) === this.form.production_order_id
      )
    },
    availableVariants() {
      if (!this.selectedOrder) {
        return this.options.product_variants
      }

      return this.options.product_variants.filter(
        variant => Number(variant.id) === Number(this.selectedOrder.product_variant_id)
      )
    },
    availableInspections() {
      return this.options.quality_inspections.filter(inspection => (
        String(inspection.production_order_id) === this.form.production_order_id
        && String(inspection.product_variant_id) === this.form.product_variant_id
      ))
    },
    selectedInspection() {
      return this.availableInspections.find(
        inspection => String(inspection.id) === this.form.quality_inspection_id
      )
    },
    availableReceiptQuantity() {
      if (!this.selectedOrder || !this.selectedInspection) {
        return 0
      }

      const currentReceiptQuantity = this.editingReceipt
        && this.editingReceipt.status !== 'cancelled'
        && String(this.editingReceipt.production_order_id) === this.form.production_order_id
        && String(this.editingReceipt.quality_inspection_id) === this.form.quality_inspection_id
        ? Number(this.editingReceipt.quantity)
        : 0
      const orderRemaining = Number(this.selectedOrder.produced_qty)
        - Number(this.selectedOrder.received_qty || 0)
        + currentReceiptQuantity
      const inspectionRemaining = Number(this.selectedInspection.passed_qty)
        - Number(this.selectedInspection.received_qty || 0)
        + currentReceiptQuantity

      return Math.max(0, Math.floor(Math.min(orderRemaining, inspectionRemaining)))
    }
  },
  created() {
    this.loadPage()
  },
  methods: {
    receiptCountByStatus(status) {
      return this.receipts.filter(receipt => receipt.status === status).length
    },
    async loadPage() {
      this.loading = true
      this.notice = ''

      try {
        const [options, page] = await Promise.all([
          apiRequest('/api/finished-goods-receipts/options'),
          apiRequest('/api/finished-goods-receipts')
        ])
        this.options = options
        this.receipts = page.data
        this.pagination = page
      } catch (error) {
        this.showRequestError(error)
      } finally {
        this.loading = false
      }
    },
    async loadReceipts(pageNumber) {
      this.loading = true

      try {
        const page = await apiRequest(`/api/finished-goods-receipts?page=${pageNumber}`)
        this.receipts = page.data
        this.pagination = page
      } catch (error) {
        this.showRequestError(error)
      } finally {
        this.loading = false
      }
    },
    startCreate() {
      this.editingId = null
      this.editingReceipt = null
      this.form = emptyForm()
      this.fieldErrors = {}
      this.formError = ''
      this.formVisible = true
    },
    startEdit(receipt) {
      this.editingId = receipt.id
      this.editingReceipt = receipt
      this.form = {
        receipt_no: receipt.receipt_no,
        production_order_id: String(receipt.production_order_id),
        quality_inspection_id: String(receipt.quality_inspection_id),
        warehouse_id: String(receipt.warehouse_id),
        product_variant_id: String(receipt.product_variant_id),
        quantity: receipt.quantity,
        unit_cost: receipt.unit_cost || '',
        status: receipt.status,
        remarks: receipt.remarks || ''
      }
      this.fieldErrors = {}
      this.formError = ''
      this.formVisible = true
    },
    syncVariant() {
      this.form.product_variant_id = this.selectedOrder
        ? String(this.selectedOrder.product_variant_id)
        : ''
      this.form.quality_inspection_id = ''
    },
    syncQuantityToAvailable() {
      this.form.quantity = Math.max(
        1,
        Math.min(Number(this.form.quantity) || 1, this.availableReceiptQuantity)
      )
    },
    closeForm() {
      this.formVisible = false
    },
    async saveReceipt() {
      this.saving = true
      this.fieldErrors = {}
      this.formError = ''

      const method = this.editingId ? 'PUT' : 'POST'
      const url = this.editingId
        ? `/api/finished-goods-receipts/${this.editingId}`
        : '/api/finished-goods-receipts'

      try {
        await apiRequest(url, method, {
          ...this.form,
          unit_cost: this.form.unit_cost === '' ? null : this.form.unit_cost
        })
        this.closeForm()
        this.notice = 'Receipt saved.'
        this.noticeType = 'success'
        await this.loadReceipts(1)
      } catch (error) {
        this.fieldErrors = error.validationErrors || {}
        this.formError = error.status === 401
          ? 'Please sign in to the Laravel application, then reload this page.'
          : (Object.keys(this.fieldErrors).length ? '' : error.message)
      } finally {
        this.saving = false
      }
    },
    async removeReceipt(receipt) {
      if (!window.confirm(`Delete receipt ${receipt.receipt_no}? Posted stock will be reversed.`)) {
        return
      }

      this.notice = ''

      try {
        await apiRequest(`/api/finished-goods-receipts/${receipt.id}`, 'DELETE')
        this.notice = 'Receipt deleted.'
        this.noticeType = 'success'
        await this.loadReceipts(this.pagination.current_page)
      } catch (error) {
        this.showRequestError(error)
      }
    },
    showRequestError(error) {
      this.notice = error.status === 401
        ? 'Please sign in to the Laravel application, then reload this page.'
        : error.message
      this.noticeType = 'error'
    },
    statusClass(status) {
      return {
        'text-bg-secondary': status === 'draft',
        'text-bg-success': status === 'posted',
        'text-bg-danger': status === 'cancelled'
      }
    }
  }
}
</script>

<style scoped>
.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  z-index: 1050;
  display: grid;
  place-items: center;
  padding: 1rem;
  overflow-y: auto;
  background: rgb(20 30 40 / 55%);
}

.receipt-dialog {
  width: min(100%, 760px);
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
}
</style>
