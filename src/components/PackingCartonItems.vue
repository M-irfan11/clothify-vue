<template>
  <section class="crud-page">
    <div class="crud-hero mb-4">
      <div>
        <span class="crud-eyebrow">Shipping</span>
        <h1 class="mb-1">Packing Carton Items</h1>
        <p class="text-muted mb-0">Manage sales order products packed into cartons.</p>
      </div>
      <button class="btn btn-primary d-inline-flex align-items-center gap-2" type="button" @click="startCreate">
        <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">add</span>
        New carton item
      </button>
    </div>

    <div v-if="notice" class="alert" :class="noticeType === 'error' ? 'alert-danger' : 'alert-success'" role="alert">
      {{ notice }}
    </div>

    <div class="row g-3 mb-4">
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">list_alt</span>
            <div><p class="crud-stat-label">Lines (page)</p><p class="crud-stat-value">{{ items.length }}</p></div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">inventory_2</span>
            <div><p class="crud-stat-label">Units packed (page)</p><p class="crud-stat-value">{{ totalPackedQuantity.toLocaleString() }}</p></div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">package_2</span>
            <div><p class="crud-stat-label">Cartons (page)</p><p class="crud-stat-value">{{ representedCartonCount }}</p></div>
          </div>
        </article>
      </div>
      <div class="col-sm-6 col-xl-3">
        <article class="card crud-stat-card">
          <div class="card-body">
            <span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">receipt_long</span>
            <div><p class="crud-stat-label">Sales orders (page)</p><p class="crud-stat-value">{{ representedOrderCount }}</p></div>
          </div>
        </article>
      </div>
    </div>

    <div class="card crud-panel">
      <div class="crud-panel-header">
        <div>
          <h2>Packed item list</h2>
          <p>{{ items.length }} records found</p>
        </div>
        <span class="crud-record-count">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
      </div>
      <div v-if="loading" class="crud-loading">Loading carton items...</div>
      <div v-else class="table-responsive">
      <table class="table table-hover align-middle crud-table">
        <thead class="table-light">
          <tr>
            <th>Carton</th>
            <th>Sales order</th>
            <th>Product / variant</th>
            <th class="text-end">Quantity</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td class="ps-4 fw-semibold">{{ item.packing_carton?.carton_no || '—' }}</td>
            <td>{{ item.packing_carton?.sales_order?.order_no || '—' }}</td>
            <td>
              <div>{{ item.sales_order_item?.product_variant?.product?.product_name || '—' }}</div>
              <small class="text-muted">
                {{ item.sales_order_item?.product_variant?.sku || '—' }}
                <span v-if="item.sales_order_item?.product_variant?.size">
                  · {{ item.sales_order_item.product_variant.size }}
                </span>
                <span v-if="item.sales_order_item?.product_variant?.color">
                  · {{ item.sales_order_item.product_variant.color }}
                </span>
              </small>
            </td>
            <td class="text-end">{{ item.quantity }} pcs</td>
            <td class="text-end text-nowrap pe-4">
              <button class="btn btn-sm btn-outline-primary me-2" type="button" :aria-label="`Edit ${item.packing_carton?.carton_no || 'carton item'}`" @click="startEdit(item)">
                <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">edit</span>
                Edit
              </button>
              <button class="btn btn-sm btn-outline-danger" type="button" :aria-label="`Delete ${item.packing_carton?.carton_no || 'carton item'}`" @click="removeItem(item)">
                <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">delete</span>
                Delete
              </button>
            </td>
          </tr>
          <tr v-if="items.length === 0">
            <td colspan="5" class="crud-empty">No carton items found.</td>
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
        @click="loadItems(pagination.current_page - 1)"
      >
        Previous
      </button>
      <span class="text-muted small">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
      <button
        class="btn btn-outline-secondary btn-sm"
        type="button"
        :disabled="pagination.current_page >= pagination.last_page"
        @click="loadItems(pagination.current_page + 1)"
      >
        Next
      </button>
    </nav>

    <div v-if="formVisible" class="modal-backdrop-custom" @click.self="closeForm">
      <section class="item-dialog crud-dialog card shadow" role="dialog" aria-modal="true" aria-labelledby="item-form-title">
        <div class="card-header d-flex justify-content-between align-items-center">
          <h2 id="item-form-title" class="h5 mb-0">{{ editingId ? 'Edit carton item' : 'New carton item' }}</h2>
          <button class="btn-close" type="button" aria-label="Close" @click="closeForm"></button>
        </div>
        <form @submit.prevent="saveItem">
          <div class="card-body">
            <div v-if="formError" class="alert alert-danger">{{ formError }}</div>
            <div v-if="Object.keys(fieldErrors).length" class="alert alert-danger">
              <ul class="mb-0">
                <li v-for="(messages, field) in fieldErrors" :key="field">
                  {{ messages[0] }}
                </li>
              </ul>
            </div>

            <div class="mb-3">
              <label class="form-label" for="item-packing-carton">Packing carton</label>
              <select
                id="item-packing-carton"
                v-model="form.packing_carton_id"
                class="form-select"
                required
                @change="handleCartonChange"
              >
                <option value="">Select carton</option>
                <option v-for="carton in options.packing_cartons" :key="carton.id" :value="String(carton.id)">
                  {{ carton.carton_no }} — {{ carton.sales_order?.order_no || 'Sales order' }}
                </option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label" for="item-sales-order-line">Sales order product</label>
              <select
                id="item-sales-order-line"
                v-model="form.sales_order_item_id"
                class="form-select"
                required
                :disabled="!form.packing_carton_id || orderItemsLoading"
                @change="syncQuantityToAvailable"
              >
                <option value="">
                  {{ orderItemsLoading ? 'Loading products...' : 'Select product' }}
                </option>
                <option
                  v-for="orderItem in availableSalesOrderItems"
                  :key="orderItem.id"
                  :value="String(orderItem.id)"
                >
                  {{ orderItemLabel(orderItem) }}
                </option>
              </select>
              <div
                v-if="selectedPackingCarton && !orderItemsLoading && !options.sales_order_items.length"
                class="alert alert-warning mt-2 mb-0"
              >
                This sales order has no product lines yet.
                <a :href="salesOrderItemsCreateUrl" target="_blank" rel="noopener">
                  Add products to {{ selectedPackingCarton.sales_order?.order_no || 'this sales order' }}
                </a>
                <button class="btn btn-sm btn-outline-secondary ms-2" type="button" @click="reloadSalesOrderItems">
                  Reload products
                </button>
              </div>
              <small
                v-else-if="selectedPackingCarton && !orderItemsLoading && !availableSalesOrderItems.length"
                class="text-muted d-block mt-1"
              >
                All product lines for this order are already assigned to cartons or fully packed.
              </small>
            </div>
            <div>
              <label class="form-label" for="item-quantity">Quantity (pcs)</label>
              <input
                id="item-quantity"
                v-model.number="form.quantity"
                class="form-control"
                type="number"
                min="1"
                :max="availableQuantity || undefined"
                step="1"
                required
              >
              <small v-if="selectedSalesOrderItem" class="text-muted d-block mt-1">
                {{ availableQuantity }} pcs remaining on this sales order line.
              </small>
            </div>
          </div>
          <div class="card-footer d-flex justify-content-end gap-2">
            <button class="btn btn-outline-secondary" type="button" @click="closeForm">Cancel</button>
            <button class="btn btn-primary" type="submit" :disabled="saving || !availableQuantity">
              {{ saving ? 'Saving...' : 'Save item' }}
            </button>
          </div>
        </form>
      </section>
    </div>
  </section>
</template>

<script>
import api from '../api'

const emptyForm = () => ({
  packing_carton_id: '',
  sales_order_item_id: '',
  quantity: 1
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
  name: 'PackingCartonItems',
  data() {
    return {
      items: [],
      options: {
        packing_cartons: [],
        sales_order_items: []
      },
      pagination: {
        current_page: 1,
        last_page: 1
      },
      form: emptyForm(),
      editingId: null,
      editingItem: null,
      formVisible: false,
      loading: false,
      orderItemsLoading: false,
      saving: false,
      fieldErrors: {},
      formError: '',
      notice: '',
      noticeType: 'success'
    }
  },
  computed: {
    totalPackedQuantity() {
      return this.items.reduce((total, item) => total + Number(item.quantity || 0), 0)
    },
    representedCartonCount() {
      return new Set(this.items.map(item => item.packing_carton_id)).size
    },
    representedOrderCount() {
      return new Set(this.items.map(item => item.packing_carton?.sales_order_id).filter(Boolean)).size
    },
    availableSalesOrderItems() {
      return this.options.sales_order_items.filter(orderItem => {
        const isCurrentOrderLine = this.editingItem
          && Number(this.editingItem.sales_order_item_id) === Number(orderItem.id)
        const isAlreadyInSelectedCarton = Number(orderItem.carton_packed_quantity) > 0
        const currentItemIsInSelectedCarton = isCurrentOrderLine
          && String(this.editingItem.packing_carton_id) === this.form.packing_carton_id
        const hasRemainingQuantity = Number(orderItem.quantity) > Number(orderItem.packed_quantity)

        return currentItemIsInSelectedCarton
          || (!isAlreadyInSelectedCarton && (hasRemainingQuantity || isCurrentOrderLine))
      })
    },
    selectedSalesOrderItem() {
      return this.options.sales_order_items.find(
        orderItem => String(orderItem.id) === this.form.sales_order_item_id
      )
    },
    selectedPackingCarton() {
      return this.options.packing_cartons.find(
        carton => String(carton.id) === this.form.packing_carton_id
      )
    },
    salesOrderItemsCreateUrl() {
      if (!this.selectedPackingCarton) {
        return ''
      }

      return new URL(
        `/sales_orders/${this.selectedPackingCarton.sales_order_id}/items/create`,
        api.defaults.baseURL
      ).href
    },
    availableQuantity() {
      if (!this.selectedSalesOrderItem) {
        return 0
      }

      const currentItemQuantity = this.editingItem
        && Number(this.editingItem.sales_order_item_id) === Number(this.selectedSalesOrderItem.id)
        ? Number(this.editingItem.quantity)
        : 0

      return Math.max(
        0,
        Number(this.selectedSalesOrderItem.quantity)
          - Number(this.selectedSalesOrderItem.packed_quantity)
          + currentItemQuantity
      )
    }
  },
  created() {
    this.loadPage()
  },
  methods: {
    async loadPage() {
      this.loading = true
      this.notice = ''

      try {
        const [options, page] = await Promise.all([
          apiRequest('/api/packing-carton-items/options'),
          apiRequest('/api/packing-carton-items')
        ])
        this.options = options
        this.items = page.data
        this.pagination = page
      } catch (error) {
        this.showRequestError(error)
      } finally {
        this.loading = false
      }
    },
    async loadItems(pageNumber) {
      this.loading = true

      try {
        const page = await apiRequest(`/api/packing-carton-items?page=${pageNumber}`)
        this.items = page.data
        this.pagination = page
      } catch (error) {
        this.showRequestError(error)
      } finally {
        this.loading = false
      }
    },
    startCreate() {
      this.editingId = null
      this.editingItem = null
      this.form = emptyForm()
      this.options.sales_order_items = []
      this.fieldErrors = {}
      this.formError = ''
      this.formVisible = true
    },
    async startEdit(item) {
      this.editingId = item.id
      this.editingItem = item
      this.form = {
        packing_carton_id: String(item.packing_carton_id),
        sales_order_item_id: String(item.sales_order_item_id),
        quantity: item.quantity
      }
      this.fieldErrors = {}
      this.formError = ''
      this.formVisible = true
      await this.loadSalesOrderItems(item.packing_carton_id)
    },
    async handleCartonChange() {
      this.form.sales_order_item_id = ''
      this.options.sales_order_items = []

      if (this.form.packing_carton_id) {
        await this.loadSalesOrderItems(this.form.packing_carton_id)
      }
    },
    async loadSalesOrderItems(packingCartonId) {
      this.orderItemsLoading = true
      this.formError = ''

      try {
        const options = await apiRequest(
          `/api/packing-carton-items/options?packing_carton_id=${packingCartonId}`
        )
        this.options.sales_order_items = options.sales_order_items
      } catch (error) {
        this.formError = error.status === 401
          ? 'Please sign in to the Laravel application, then reload this page.'
          : error.message
      } finally {
        this.orderItemsLoading = false
      }
    },
    async reloadSalesOrderItems() {
      if (this.form.packing_carton_id) {
        await this.loadSalesOrderItems(this.form.packing_carton_id)
      }
    },
    closeForm() {
      this.formVisible = false
    },
    syncQuantityToAvailable() {
      const maximumQuantity = this.availableQuantity
      this.form.quantity = maximumQuantity > 0
        ? Math.max(1, Math.min(Number(this.form.quantity) || 1, maximumQuantity))
        : 1
    },
    orderItemLabel(orderItem) {
      const productName = orderItem.product_variant?.product?.product_name || 'Product'
      const sku = orderItem.product_variant?.sku || '—'
      const currentQuantity = this.editingItem
        && Number(this.editingItem.sales_order_item_id) === Number(orderItem.id)
        ? Number(this.editingItem.quantity)
        : 0
      const remainingQuantity = Number(orderItem.quantity)
        - Number(orderItem.packed_quantity)
        + currentQuantity

      return `${productName} · ${sku} — ${remainingQuantity} pcs available`
    },
    async saveItem() {
      this.saving = true
      this.fieldErrors = {}
      this.formError = ''

      const method = this.editingId ? 'PUT' : 'POST'
      const url = this.editingId
        ? `/api/packing-carton-items/${this.editingId}`
        : '/api/packing-carton-items'

      try {
        await apiRequest(url, method, this.form)
        this.closeForm()
        await this.loadItems(1)
        this.notice = 'Carton item saved.'
        this.noticeType = 'success'
      } catch (error) {
        this.fieldErrors = error.validationErrors || {}
        this.formError = error.status === 401
          ? 'Please sign in to the Laravel application, then reload this page.'
          : (Object.keys(this.fieldErrors).length ? '' : error.message)
      } finally {
        this.saving = false
      }
    },
    async removeItem(item) {
      const productName = item.sales_order_item?.product_variant?.product?.product_name || 'this item'
      if (!window.confirm(`Delete ${productName} from ${item.packing_carton?.carton_no || 'this carton'}?`)) {
        return
      }

      try {
        await apiRequest(`/api/packing-carton-items/${item.id}`, 'DELETE')
        await this.loadItems(1)
        this.notice = 'Carton item deleted.'
        this.noticeType = 'success'
      } catch (error) {
        this.showRequestError(error)
      }
    },
    showRequestError(error) {
      this.notice = error.status === 401
        ? 'Please sign in to the Laravel application, then reload this page.'
        : error.message
      this.noticeType = 'error'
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

.item-dialog {
  width: min(100%, 620px);
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
}
</style>
