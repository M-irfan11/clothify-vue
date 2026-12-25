<template>
  <section class="crud-page">
    <div class="crud-hero mb-4">
      <div>
        <span class="crud-eyebrow">Shipping</span>
        <h1 class="mb-1">Packing Cartons</h1>
        <p class="text-muted mb-0">Manage cartons packed for sales orders and shipments.</p>
      </div>
      <button class="btn btn-primary d-inline-flex align-items-center gap-2" type="button" @click="startCreate">
        <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">add</span>
        New carton
      </button>
    </div>

    <div v-if="notice" class="alert" :class="noticeType === 'error' ? 'alert-danger' : 'alert-success'" role="alert">
      {{ notice }}
    </div>

    <div class="row g-3 mb-4">
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">inventory_2</span>
            <div><p class="crud-stat-label">Cartons (page)</p><p class="crud-stat-value">{{ cartons.length }}</p></div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">inventory</span>
            <div><p class="crud-stat-label">Open (page)</p><p class="crud-stat-value">{{ cartonCountByStatus('open') }}</p></div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">package_2</span>
            <div><p class="crud-stat-label">Packed (page)</p><p class="crud-stat-value">{{ cartonCountByStatus('packed') }}</p></div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">local_shipping</span>
            <div><p class="crud-stat-label">Shipped (page)</p><p class="crud-stat-value">{{ cartonCountByStatus('shipped') }}</p></div>
          </div>
        </article>
      </div>
    </div>

    <div class="card crud-panel">
      <div class="crud-panel-header">
        <div>
          <h2>Carton list</h2>
          <p>{{ cartons.length }} records found</p>
        </div>
        <span class="crud-record-count">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
      </div>
      <div v-if="loading" class="crud-loading">Loading cartons...</div>
      <div v-else class="table-responsive">
      <table class="table table-hover align-middle crud-table">
        <thead class="table-light">
          <tr>
            <th>Carton</th>
            <th>Sales order</th>
            <th>Shipment</th>
            <th class="text-end">Gross weight</th>
            <th class="text-end">Net weight</th>
            <th>Status</th>
            <th>Packed by</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="carton in cartons" :key="carton.id">
            <td class="ps-4 fw-semibold">{{ carton.carton_no }}</td>
            <td>{{ carton.sales_order?.order_no || '—' }}</td>
            <td>{{ carton.shipment?.shipment_no || '—' }}</td>
            <td class="text-end">{{ formatWeight(carton.gross_weight) }}</td>
            <td class="text-end">{{ formatWeight(carton.net_weight) }}</td>
            <td>
              <span class="badge" :class="statusClass(carton.status)">
                {{ carton.status }}
              </span>
            </td>
            <td>{{ carton.packed_by?.name || '—' }}</td>
            <td class="text-end text-nowrap pe-4">
              <button class="btn btn-sm btn-outline-primary me-2" type="button" :aria-label="`Edit ${carton.carton_no}`" @click="startEdit(carton)">
                <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">edit</span>
                Edit
              </button>
              <button class="btn btn-sm btn-outline-danger" type="button" :aria-label="`Delete ${carton.carton_no}`" @click="removeCarton(carton)">
                <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">delete</span>
                Delete
              </button>
            </td>
          </tr>
          <tr v-if="cartons.length === 0">
            <td colspan="8" class="crud-empty">No cartons found.</td>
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
        @click="loadCartons(pagination.current_page - 1)"
      >
        Previous
      </button>
      <span class="text-muted small">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
      <button
        class="btn btn-outline-secondary btn-sm"
        type="button"
        :disabled="pagination.current_page >= pagination.last_page"
        @click="loadCartons(pagination.current_page + 1)"
      >
        Next
      </button>
    </nav>

    <div v-if="formVisible" class="modal-backdrop-custom" @click.self="closeForm">
      <section class="carton-dialog crud-dialog card shadow" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div class="card-header d-flex justify-content-between align-items-center">
          <h2 id="form-title" class="h5 mb-0">{{ editingId ? 'Edit carton' : 'New carton' }}</h2>
          <button class="btn-close" type="button" aria-label="Close" @click="closeForm"></button>
        </div>
        <form @submit.prevent="saveCarton">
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
                <label class="form-label" for="carton-no">Carton number</label>
                <input id="carton-no" v-model.trim="form.carton_no" class="form-control" maxlength="30" required>
              </div>
              <div class="col-md-6">
                <label class="form-label" for="carton-status">Status</label>
                <select id="carton-status" v-model="form.status" class="form-select" required>
                  <option value="open">Open</option>
                  <option value="packed">Packed</option>
                  <option value="shipped">Shipped</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label" for="carton-sales-order">Sales order</label>
                <select
                  id="carton-sales-order"
                  v-model="form.sales_order_id"
                  class="form-select"
                  required
                  @change="form.shipment_id = ''"
                >
                  <option value="">Select sales order</option>
                  <option v-for="order in options.sales_orders" :key="order.id" :value="String(order.id)">
                    {{ order.order_no }} — {{ order.status }}
                  </option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label" for="carton-shipment">Shipment (optional)</label>
                <select id="carton-shipment" v-model="form.shipment_id" class="form-select">
                  <option value="">No shipment</option>
                  <option v-for="shipment in availableShipments" :key="shipment.id" :value="String(shipment.id)">
                    {{ shipment.shipment_no }} — {{ shipment.status }}
                  </option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label" for="carton-gross-weight">Gross weight (kg)</label>
                <input
                  id="carton-gross-weight"
                  v-model="form.gross_weight"
                  class="form-control"
                  type="number"
                  min="0"
                  max="9999999.999"
                  step="0.001"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label" for="carton-net-weight">Net weight (kg)</label>
                <input
                  id="carton-net-weight"
                  v-model="form.net_weight"
                  class="form-control"
                  type="number"
                  min="0"
                  max="9999999.999"
                  step="0.001"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label" for="carton-packed-by">Packed by</label>
                <select id="carton-packed-by" v-model="form.packed_by" class="form-select" required>
                  <option value="">Select user</option>
                  <option v-for="user in options.users" :key="user.id" :value="String(user.id)">
                    {{ user.name }}
                  </option>
                </select>
              </div>
            </div>
          </div>
          <div class="card-footer d-flex justify-content-end gap-2">
            <button class="btn btn-outline-secondary" type="button" @click="closeForm">Cancel</button>
            <button class="btn btn-primary" type="submit" :disabled="saving">
              {{ saving ? 'Saving...' : 'Save carton' }}
            </button>
          </div>
        </form>
      </section>
    </div>
  </section>
</template>

<script>
const emptyForm = () => ({
  carton_no: '',
  sales_order_id: '',
  shipment_id: '',
  gross_weight: '',
  net_weight: '',
  status: 'open',
  packed_by: ''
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
  name: 'PackingCartons',
  data() {
    return {
      cartons: [],
      options: {
        sales_orders: [],
        shipments: [],
        users: []
      },
      pagination: {
        current_page: 1,
        last_page: 1
      },
      form: emptyForm(),
      editingId: null,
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
    availableShipments() {
      if (!this.form.sales_order_id) {
        return []
      }

      return this.options.shipments.filter(
        shipment => String(shipment.sales_order_id) === this.form.sales_order_id
      )
    }
  },
  created() {
    this.loadPage()
  },
  methods: {
    cartonCountByStatus(status) {
      return this.cartons.filter(carton => carton.status === status).length
    },
    async loadPage() {
      this.loading = true
      this.notice = ''

      try {
        const [options, page] = await Promise.all([
          apiRequest('/api/packing-cartons/options'),
          apiRequest('/api/packing-cartons')
        ])
        this.options = options
        this.cartons = page.data
        this.pagination = page
      } catch (error) {
        this.showRequestError(error)
      } finally {
        this.loading = false
      }
    },
    async loadCartons(pageNumber) {
      this.loading = true

      try {
        const page = await apiRequest(`/api/packing-cartons?page=${pageNumber}`)
        this.cartons = page.data
        this.pagination = page
      } catch (error) {
        this.showRequestError(error)
      } finally {
        this.loading = false
      }
    },
    startCreate() {
      this.editingId = null
      this.form = emptyForm()
      this.fieldErrors = {}
      this.formError = ''
      this.formVisible = true
    },
    startEdit(carton) {
      this.editingId = carton.id
      this.form = {
        carton_no: carton.carton_no,
        sales_order_id: String(carton.sales_order_id),
        shipment_id: carton.shipment_id ? String(carton.shipment_id) : '',
        gross_weight: carton.gross_weight ?? '',
        net_weight: carton.net_weight ?? '',
        status: carton.status,
        packed_by: String(carton.packed_by)
      }
      this.fieldErrors = {}
      this.formError = ''
      this.formVisible = true
    },
    closeForm() {
      this.formVisible = false
    },
    async saveCarton() {
      this.saving = true
      this.fieldErrors = {}
      this.formError = ''

      const method = this.editingId ? 'PUT' : 'POST'
      const url = this.editingId
        ? `/api/packing-cartons/${this.editingId}`
        : '/api/packing-cartons'

      try {
        await apiRequest(url, method, {
          ...this.form,
          shipment_id: this.form.shipment_id || null,
          gross_weight: this.form.gross_weight === '' ? null : this.form.gross_weight,
          net_weight: this.form.net_weight === '' ? null : this.form.net_weight
        })
        this.closeForm()
        this.notice = 'Carton saved.'
        this.noticeType = 'success'
        await this.loadCartons(1)
      } catch (error) {
        this.fieldErrors = error.validationErrors || {}
        this.formError = error.status === 401
          ? 'Please sign in to the Laravel application, then reload this page.'
          : (Object.keys(this.fieldErrors).length ? '' : error.message)
      } finally {
        this.saving = false
      }
    },
    async removeCarton(carton) {
      if (!window.confirm(`Delete carton ${carton.carton_no}?`)) {
        return
      }

      this.notice = ''

      try {
        await apiRequest(`/api/packing-cartons/${carton.id}`, 'DELETE')
        this.notice = 'Carton deleted.'
        this.noticeType = 'success'
        await this.loadCartons(this.pagination.current_page)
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
    formatWeight(weight) {
      return weight === null || weight === '' ? '—' : `${weight} kg`
    },
    statusClass(status) {
      return {
        'text-bg-secondary': status === 'open',
        'text-bg-info': status === 'packed',
        'text-bg-success': status === 'shipped'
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

.carton-dialog {
  width: min(100%, 760px);
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
}

</style>
