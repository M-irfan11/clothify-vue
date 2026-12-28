<template>
  <section class="crud-page goods-receipts-page">
    <div class="crud-hero mb-4">
      <div>
        <span class="crud-eyebrow">Purchasing / Inventory</span>
        <h1 class="mb-1">Goods Receipts</h1>
        <p class="text-muted mb-0">Receive purchase-order materials, record QC quantities, and update raw-material stock.</p>
      </div>
      <button class="btn btn-primary d-inline-flex align-items-center gap-2" type="button" @click="startCreate">
        <span class="material-symbols-rounded crud-table-icon" aria-hidden="true">add</span>
        New goods receipt
      </button>
    </div>

    <div v-if="notice" class="alert" :class="noticeType === 'error' ? 'alert-danger' : 'alert-success'" role="alert">
      {{ notice }}
    </div>

    <div class="row g-3 mb-4">
      <div class="col-sm-6 col-xl-3"><article class="card crud-stat-card"><div class="card-body"><span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">receipt_long</span><div><p class="crud-stat-label">Receipts (page)</p><p class="crud-stat-value">{{ receipts.length }}</p></div></div></article></div>
      <div class="col-sm-6 col-xl-3"><article class="card crud-stat-card"><div class="card-body"><span class="material-symbols-rounded gr-stat-icon-success" aria-hidden="true">inventory</span><div><p class="crud-stat-label">Received (page)</p><p class="crud-stat-value">{{ countByStatus('received') }}</p></div></div></article></div>
      <div class="col-sm-6 col-xl-3"><article class="card crud-stat-card"><div class="card-body"><span class="material-symbols-rounded gr-stat-icon-warning" aria-hidden="true">draft</span><div><p class="crud-stat-label">Drafts (page)</p><p class="crud-stat-value">{{ countByStatus('draft') }}</p></div></div></article></div>
      <div class="col-sm-6 col-xl-3"><article class="card crud-stat-card"><div class="card-body"><span class="material-symbols-rounded gr-stat-icon-success" aria-hidden="true">scale</span><div><p class="crud-stat-label">Accepted qty (page)</p><p class="crud-stat-value">{{ acceptedQuantity.toLocaleString() }}</p></div></div></article></div>
    </div>

    <div class="card crud-panel">
      <div class="crud-panel-header"><div><h2>Goods receipt register</h2><p>{{ receipts.length }} records found</p></div><span class="crud-record-count">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span></div>
      <div v-if="loading" class="crud-loading">Loading goods receipts...</div>
      <div v-else class="table-responsive">
        <table class="table table-hover align-middle crud-table">
          <thead><tr><th>GRN</th><th>Purchase order</th><th>Warehouse</th><th>Challan</th><th>Date</th><th>Lines</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="receipt in receipts" :key="receipt.id">
              <td class="ps-4 fw-semibold">{{ receipt.grn_no }}</td>
              <td>{{ receipt.purchase_order?.po_no || '—' }}</td>
              <td>{{ receipt.warehouse?.warehouse_name || '—' }}</td>
              <td>{{ receipt.challan_no || '—' }}</td>
              <td>{{ formatDate(receipt.received_date) }}</td>
              <td>{{ receipt.items?.length || 0 }}</td>
              <td><span class="badge" :class="statusClass(receipt.status)">{{ receipt.status }}</span></td>
              <td class="text-end text-nowrap pe-4"><button class="btn btn-sm btn-outline-primary me-2" type="button" @click="startEdit(receipt)"><span class="material-symbols-rounded crud-table-icon" aria-hidden="true">edit</span> Edit</button><button class="btn btn-sm btn-outline-danger" type="button" @click="removeReceipt(receipt)"><span class="material-symbols-rounded crud-table-icon" aria-hidden="true">delete</span> Delete</button></td>
            </tr>
            <tr v-if="receipts.length === 0"><td colspan="8" class="crud-empty"><span class="material-symbols-rounded gr-empty-icon" aria-hidden="true">inventory_2</span><p class="fw-semibold mb-1">No goods receipts yet</p><p class="text-muted small mb-3">Create a receipt from an approved purchase order.</p><button class="btn btn-sm btn-outline-primary" type="button" @click="startCreate">Record first receipt</button></td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <nav v-if="pagination.last_page > 1" class="crud-pagination"><button class="btn btn-outline-secondary btn-sm" type="button" :disabled="pagination.current_page <= 1" @click="loadReceipts(pagination.current_page - 1)">Previous</button><span>Page {{ pagination.current_page }} of {{ pagination.last_page }}</span><button class="btn btn-outline-secondary btn-sm" type="button" :disabled="pagination.current_page >= pagination.last_page" @click="loadReceipts(pagination.current_page + 1)">Next</button></nav>

    <div v-if="formVisible" class="modal-backdrop-custom" @click.self="closeForm">
      <section class="goods-receipt-dialog crud-dialog card shadow" role="dialog" aria-modal="true" aria-labelledby="goods-receipt-form-title">
        <div class="card-header d-flex justify-content-between align-items-center"><div><h2 id="goods-receipt-form-title" class="h5 mb-1">{{ editingId ? 'Edit goods receipt' : 'New goods receipt' }}</h2><p class="text-muted small mb-0">Add received quantities against one purchase order.</p></div><button class="btn-close" type="button" aria-label="Close" @click="closeForm"></button></div>
        <form @submit.prevent="saveReceipt">
          <div class="card-body">
            <div v-if="formError" class="alert alert-danger">{{ formError }}</div>
            <div v-if="Object.keys(fieldErrors).length" class="alert alert-danger"><ul class="mb-0"><li v-for="(messages, field) in fieldErrors" :key="field">{{ messages[0] }}</li></ul></div>
            <div class="row g-3">
              <div class="col-md-6"><label class="form-label" for="grn-no">GRN number</label><input id="grn-no" v-model.trim="form.grn_no" class="form-control" maxlength="30" required></div>
              <div class="col-md-6"><label class="form-label" for="grn-status">Status</label><select id="grn-status" v-model="form.status" class="form-select" required><option value="draft">Draft</option><option value="received">Received (updates stock)</option><option value="closed">Closed</option></select></div>
              <div class="col-md-6"><label class="form-label" for="grn-po">Purchase order</label><select id="grn-po" v-model="form.purchase_order_id" class="form-select" required :disabled="Boolean(editingId)" @change="selectPurchaseOrder"><option value="">Select purchase order</option><option v-for="order in options.purchase_orders" :key="order.id" :value="String(order.id)">{{ order.po_no }} · {{ order.supplier?.company_name || 'Supplier' }}</option></select><small v-if="selectedOrder" class="text-muted">{{ selectedOrder.warehouse?.warehouse_name || '—' }} · {{ selectedOrder.status }}</small></div>
              <div class="col-md-6"><label class="form-label" for="grn-warehouse">Receiving warehouse</label><select id="grn-warehouse" v-model="form.warehouse_id" class="form-select" required><option value="">Select warehouse</option><option v-for="warehouse in options.warehouses" :key="warehouse.id" :value="String(warehouse.id)">{{ warehouse.warehouse_name }}</option></select></div>
              <div class="col-md-6"><label class="form-label" for="grn-challan">Supplier challan</label><input id="grn-challan" v-model.trim="form.challan_no" class="form-control" maxlength="50"></div>
              <div class="col-md-6"><label class="form-label" for="grn-date">Received date</label><input id="grn-date" v-model="form.received_date" class="form-control" type="date" required></div>
              <div class="col-12"><label class="form-label mb-2">Received materials</label><div v-if="!form.purchase_order_id" class="rounded border bg-light p-3 text-muted small">Select a purchase order to load its materials.</div><div v-else-if="!form.items.length" class="rounded border bg-light p-3 text-muted small">No purchase-order items are available for receipt.</div><div v-else class="table-responsive border rounded"><table class="table table-sm align-middle mb-0"><thead class="table-light"><tr><th>Material</th><th class="text-end">Available</th><th style="width: 8rem">Received</th><th style="width: 8rem">Accepted</th><th style="width: 8rem">Rejected</th></tr></thead><tbody><tr v-for="(item, index) in form.items" :key="item.purchase_order_item_id"><td><strong>{{ item.material?.material_name || item.purchase_order_item?.material?.material_name || 'Material' }}</strong><small class="d-block text-muted">Ordered: {{ item.ordered_qty }}</small><div v-if="fieldErrors[`items.${index}.received_qty`]" class="invalid-feedback d-block">{{ fieldErrors[`items.${index}.received_qty`][0] }}</div></td><td class="text-end text-nowrap">{{ item.available_receipt_qty }} {{ item.unit || '' }}</td><td><input v-model.number="item.received_qty" class="form-control form-control-sm" type="number" min="0" step="0.001"></td><td><input v-model.number="item.accepted_qty" class="form-control form-control-sm" type="number" min="0" step="0.001"></td><td><input v-model.number="item.rejected_qty" class="form-control form-control-sm" type="number" min="0" step="0.001"></td></tr></tbody></table></div><div v-if="fieldErrors.items" class="invalid-feedback d-block">{{ fieldErrors.items[0] }}</div></div>
              <div class="col-12"><label class="form-label" for="grn-remarks">Remarks</label><textarea id="grn-remarks" v-model.trim="form.remarks" class="form-control" rows="2" maxlength="255"></textarea></div>
            </div>
          </div>
          <div class="card-footer d-flex justify-content-end gap-2"><button class="btn btn-outline-secondary" type="button" :disabled="saving" @click="closeForm">Cancel</button><button class="btn btn-primary" type="submit" :disabled="saving || selectedItems.length === 0"><span v-if="saving" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>{{ saving ? 'Saving...' : 'Save receipt' }}</button></div>
        </form>
      </section>
    </div>
  </section>
</template>

<script>
const emptyForm = () => ({ grn_no: '', purchase_order_id: '', warehouse_id: '', challan_no: '', received_date: new Date().toISOString().slice(0, 10), status: 'draft', remarks: '', items: [] })

function csrfToken() { const cookie = document.cookie.split('; ').find(item => item.startsWith('XSRF-TOKEN=')); return cookie ? decodeURIComponent(cookie.substring('XSRF-TOKEN='.length)) : '' }

async function apiRequest(url, method = 'GET', body = null) {
  const headers = { Accept: 'application/json' }
  if (body !== null) headers['Content-Type'] = 'application/json'
  if (method !== 'GET' && csrfToken()) headers['X-XSRF-TOKEN'] = csrfToken()
  const response = await fetch(url, { method, headers, credentials: 'same-origin', body: body === null ? undefined : JSON.stringify(body) })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) { const error = new Error(payload.message || `Request failed (${response.status})`); error.status = response.status; error.validationErrors = payload.errors || {}; throw error }
  return payload
}

export default {
  name: 'GoodsReceipts',
  data() { return { receipts: [], options: { purchase_orders: [], warehouses: [] }, pagination: { current_page: 1, last_page: 1 }, form: emptyForm(), editingId: null, editingReceipt: null, formVisible: false, loading: false, saving: false, fieldErrors: {}, formError: '', notice: '', noticeType: 'success' } },
  computed: {
    selectedOrder() { return this.options.purchase_orders.find(order => String(order.id) === String(this.form.purchase_order_id)) },
    selectedItems() { return this.form.items.filter(item => Number(item.received_qty) > 0) },
    acceptedQuantity() { return this.receipts.reduce((total, receipt) => total + (receipt.items || []).reduce((sum, item) => sum + Number(item.accepted_qty || 0), 0), 0) }
  },
  created() { this.loadPage() },
  methods: {
    countByStatus(status) { return this.receipts.filter(receipt => receipt.status === status).length },
    formatDate(value) { return value ? new Date(`${value}T00:00:00`).toLocaleDateString() : '—' },
    async loadPage() { this.loading = true; try { const [options, page] = await Promise.all([apiRequest('/api/goods-receipts/options'), apiRequest('/api/goods-receipts')]); this.options = options; this.receipts = page.data; this.pagination = page } catch (error) { this.showRequestError(error) } finally { this.loading = false } },
    async loadReceipts(page) { this.loading = true; try { const result = await apiRequest(`/api/goods-receipts?page=${page}`); this.receipts = result.data; this.pagination = result } catch (error) { this.showRequestError(error) } finally { this.loading = false } },
    startCreate() { this.editingId = null; this.editingReceipt = null; this.form = emptyForm(); this.fieldErrors = {}; this.formError = ''; this.formVisible = true },
    startEdit(receipt) { this.editingId = receipt.id; this.editingReceipt = receipt; this.form = { grn_no: receipt.grn_no, purchase_order_id: String(receipt.purchase_order_id), warehouse_id: String(receipt.warehouse_id), challan_no: receipt.challan_no || '', received_date: receipt.received_date, status: receipt.status, remarks: receipt.remarks || '', items: (receipt.items || []).map(item => ({ ...item, purchase_order_item_id: String(item.purchase_order_item_id), material: item.material || item.purchase_order_item?.material, ordered_qty: item.purchase_order_item?.ordered_qty || item.received_qty, available_receipt_qty: Number(item.received_qty) })) }; this.fieldErrors = {}; this.formError = ''; this.formVisible = true },
    selectPurchaseOrder() { if (!this.selectedOrder) { this.form.items = []; return } this.form.warehouse_id = this.form.warehouse_id || String(this.selectedOrder.warehouse_id || ''); this.form.items = (this.selectedOrder.items || []).filter(item => Number(item.available_receipt_qty) > 0).map(item => ({ purchase_order_item_id: String(item.id), material_id: item.material_id, material: item.material, ordered_qty: item.ordered_qty, available_receipt_qty: item.available_receipt_qty, unit: item.material?.unit || '', received_qty: 0, accepted_qty: 0, rejected_qty: 0, remarks: '' })) },
    closeForm() { this.formVisible = false },
    async saveReceipt() { this.saving = true; this.fieldErrors = {}; this.formError = ''; try { const url = this.editingId ? `/api/goods-receipts/${this.editingId}` : '/api/goods-receipts'; await apiRequest(url, this.editingId ? 'PUT' : 'POST', { ...this.form, items: this.selectedItems.map(({ purchase_order_item_id, received_qty, accepted_qty, rejected_qty, remarks }) => ({ purchase_order_item_id, received_qty, accepted_qty, rejected_qty, remarks })) }); this.closeForm(); this.notice = 'Goods receipt saved.'; this.noticeType = 'success'; await this.loadReceipts(1) } catch (error) { this.fieldErrors = error.validationErrors || {}; this.formError = Object.keys(this.fieldErrors).length ? '' : error.message } finally { this.saving = false } },
    async removeReceipt(receipt) { if (!window.confirm(`Delete goods receipt ${receipt.grn_no}? Received stock will be reversed.`)) return; try { await apiRequest(`/api/goods-receipts/${receipt.id}`, 'DELETE'); this.notice = 'Goods receipt deleted.'; this.noticeType = 'success'; await this.loadReceipts(this.pagination.current_page) } catch (error) { this.showRequestError(error) } },
    showRequestError(error) { this.notice = error.message; this.noticeType = 'error' },
    statusClass(status) { return { draft: 'text-bg-secondary', received: 'text-bg-success', closed: 'text-bg-primary' }[status] || 'text-bg-light' }
  }
}
</script>

<style scoped>
.modal-backdrop-custom { background: rgb(20 30 40 / 55%); display: grid; inset: 0; overflow-y: auto; padding: 1rem; place-items: center; position: fixed; z-index: 1050; }
.goods-receipt-dialog { max-height: calc(100vh - 2rem); overflow-y: auto; width: min(100%, 900px); }
.gr-stat-icon-success, .gr-stat-icon-warning { align-items: center; background: #e7f8ef; border-radius: .8rem; color: #2dce89; display: inline-flex; flex: 0 0 auto; font-size: 1.35rem; height: 2.75rem; justify-content: center; width: 2.75rem; }
.gr-stat-icon-warning { background: #fff3dc; color: #fb6340; }
.gr-empty-icon { color: #77738d; display: block; font-size: 2rem; margin: 0 auto .75rem; }
</style>
