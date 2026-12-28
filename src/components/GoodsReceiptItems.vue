<script setup>
import { computed, onMounted, ref } from 'vue'

const url = '/api/goods-receipts-items'
const items = ref([])
const options = ref({ goods_receipts: [] })
const loading = ref(true)
const saving = ref(false)
const formVisible = ref(false)
const editingId = ref(null)
const error = ref('')
const formError = ref('')
const fieldErrors = ref({})
const pagination = ref({ current_page: 1, last_page: 1 })
const emptyForm = () => ({ goods_receipt_id: '', purchase_order_item_id: '', received_qty: 1, accepted_qty: 0, rejected_qty: 0, remarks: '' })
const form = ref(emptyForm())

const selectedReceipt = computed(() => options.value.goods_receipts.find((receipt) => String(receipt.id) === String(form.value.goods_receipt_id)))
const receiptItems = computed(() => selectedReceipt.value?.purchase_order?.items || selectedReceipt.value?.items?.map((item) => item.purchase_order_item) || [])
const totalReceived = computed(() => items.value.reduce((total, item) => total + Number(item.received_qty || 0), 0))
const totalAccepted = computed(() => items.value.reduce((total, item) => total + Number(item.accepted_qty || 0), 0))

function csrfToken() {
  const tokenCookie = document.cookie.split('; ').find((cookie) => cookie.startsWith('XSRF-TOKEN='))
  return tokenCookie ? decodeURIComponent(tokenCookie.substring('XSRF-TOKEN='.length)) : ''
}

async function apiRequest(path, method = 'GET', body = null) {
  const headers = { Accept: 'application/json' }
  if (body !== null) headers['Content-Type'] = 'application/json'
  if (method !== 'GET' && csrfToken()) headers['X-XSRF-TOKEN'] = csrfToken()
  const response = await fetch(path, { method, headers, credentials: 'same-origin', body: body === null ? undefined : JSON.stringify(body) })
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
    const [page, itemOptions] = await Promise.all([apiRequest(`${url}?page=${pageNumber}`), apiRequest(`${url}/options`)])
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
  fieldErrors.value = {}
  formError.value = ''
  formVisible.value = true
}

function openEdit(item) {
  editingId.value = item.id
  form.value = {
    goods_receipt_id: String(item.goods_receipt_id),
    purchase_order_item_id: String(item.purchase_order_item_id),
    received_qty: item.received_qty,
    accepted_qty: item.accepted_qty,
    rejected_qty: item.rejected_qty,
    remarks: item.remarks || ''
  }
  fieldErrors.value = {}
  formError.value = ''
  formVisible.value = true
}

function closeForm() {
  formVisible.value = false
  form.value = emptyForm()
  editingId.value = null
  fieldErrors.value = {}
  formError.value = ''
}

async function save() {
  saving.value = true
  fieldErrors.value = {}
  formError.value = ''
  try {
    const path = editingId.value ? `${url}/${editingId.value}` : url
    await apiRequest(path, editingId.value ? 'PUT' : 'POST', form.value)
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
  if (!window.confirm(`Delete item from ${item.goods_receipt?.grn_no || 'this receipt'}?`)) return
  try {
    await apiRequest(`${url}/${item.id}`, 'DELETE')
    await load(pagination.value.current_page)
  } catch (requestError) {
    error.value = requestError.message
  }
}

function materialLabel(item) {
  const material = item.material || item.purchase_order_item?.material
  return `${material?.material_name || 'Material'}${material?.material_code ? ` (${material.material_code})` : ''}`
}

function statusClass(status) {
  return { draft: 'text-bg-secondary', received: 'text-bg-success', closed: 'text-bg-primary' }[status] || 'text-bg-light'
}

onMounted(load)
</script>

<template>
  <section class="crud-page">
    <div class="crud-hero mb-4">
      <div><span class="crud-eyebrow">Purchasing / Inventory</span><h1 class="mb-1">Goods Receipt Items</h1><p class="text-muted mb-0">Manage material lines, received quantities, and QC accepted or rejected quantities.</p></div>
      <button class="btn btn-primary d-inline-flex align-items-center gap-2" type="button" @click="openCreate"><span class="material-symbols-rounded crud-table-icon" aria-hidden="true">add</span>Add receipt item</button>
    </div>
    <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>
    <div class="row g-3 mb-4">
      <div class="col-sm-6 col-xl-3"><article class="card crud-stat-card"><div class="card-body"><span class="material-symbols-rounded crud-stat-icon" aria-hidden="true">list_alt</span><div><p class="crud-stat-label">Lines (page)</p><p class="crud-stat-value">{{ items.length }}</p></div></div></article></div>
      <div class="col-sm-6 col-xl-3"><article class="card crud-stat-card"><div class="card-body"><span class="material-symbols-rounded gri-stat-icon" aria-hidden="true">move_to_inbox</span><div><p class="crud-stat-label">Received qty</p><p class="crud-stat-value">{{ totalReceived.toLocaleString() }}</p></div></div></article></div>
      <div class="col-sm-6 col-xl-3"><article class="card crud-stat-card"><div class="card-body"><span class="material-symbols-rounded gri-stat-icon gri-success" aria-hidden="true">task_alt</span><div><p class="crud-stat-label">Accepted qty</p><p class="crud-stat-value">{{ totalAccepted.toLocaleString() }}</p></div></div></article></div>
      <div class="col-sm-6 col-xl-3"><article class="card crud-stat-card"><div class="card-body"><span class="material-symbols-rounded gri-stat-icon gri-warning" aria-hidden="true">rule</span><div><p class="crud-stat-label">QC pending qty</p><p class="crud-stat-value">{{ (totalReceived - totalAccepted).toLocaleString() }}</p></div></div></article></div>
    </div>
    <div class="card crud-panel">
      <div class="crud-panel-header"><div><h2>Receipt item register</h2><p>{{ items.length }} records on this page</p></div><span class="crud-record-count">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span></div>
      <div v-if="loading" class="crud-loading">Loading goods receipt items...</div>
      <div v-else class="table-responsive"><table class="table table-hover align-middle crud-table"><thead><tr><th>GRN</th><th>Date</th><th>Status</th><th>Material</th><th>PO</th><th class="text-end">Received</th><th class="text-end">Accepted</th><th class="text-end">Rejected</th><th class="text-end">Actions</th></tr></thead><tbody>
        <tr v-for="item in items" :key="item.id"><td class="ps-4 fw-semibold">{{ item.goods_receipt?.grn_no || `#${item.goods_receipt_id}` }}</td><td class="text-nowrap">{{ item.goods_receipt?.received_date?.slice(0, 10) || '—' }}</td><td><span class="badge rounded-pill text-capitalize" :class="statusClass(item.goods_receipt?.status)">{{ item.goods_receipt?.status || '—' }}</span></td><td><div>{{ materialLabel(item) }}</div><small class="text-muted">{{ item.material?.unit || item.purchase_order_item?.material?.unit || '—' }}</small></td><td>{{ item.goods_receipt?.purchase_order?.po_no || '—' }}</td><td class="text-end">{{ item.received_qty }}</td><td class="text-end text-success">{{ item.accepted_qty }}</td><td class="text-end text-danger">{{ item.rejected_qty }}</td><td class="text-end text-nowrap"><button class="btn btn-sm btn-outline-primary me-2" type="button" @click="openEdit(item)">Edit</button><button class="btn btn-sm btn-outline-danger" type="button" @click="remove(item)">Delete</button></td></tr>
        <tr v-if="items.length === 0"><td colspan="9" class="crud-empty"><span class="material-symbols-rounded gri-empty-icon" aria-hidden="true">inventory_2</span><p class="fw-semibold mb-1">No goods receipt items found</p><p class="text-muted small mb-3">Add material lines to a draft goods receipt.</p><button class="btn btn-sm btn-outline-primary" type="button" @click="openCreate">Add first item</button></td></tr>
      </tbody></table></div>
    </div>
    <nav v-if="pagination.last_page > 1" class="crud-pagination"><button class="btn btn-sm btn-outline-secondary" type="button" :disabled="pagination.current_page <= 1" @click="load(pagination.current_page - 1)">Previous</button><span>Page {{ pagination.current_page }} of {{ pagination.last_page }}</span><button class="btn btn-sm btn-outline-secondary" type="button" :disabled="pagination.current_page >= pagination.last_page" @click="load(pagination.current_page + 1)">Next</button></nav>
    <div v-if="formVisible" class="modal-backdrop-custom" @click.self="closeForm"><section class="receipt-item-dialog crud-dialog card shadow" role="dialog" aria-modal="true" aria-labelledby="receipt-item-form-title"><div class="card-header d-flex justify-content-between align-items-center"><div><h2 id="receipt-item-form-title" class="h5 mb-1">{{ editingId ? 'Edit receipt item' : 'Add receipt item' }}</h2><p class="text-muted small mb-0">Only draft receipts can be changed.</p></div><button class="btn-close" type="button" aria-label="Close" @click="closeForm"></button></div><form @submit.prevent="save"><div class="card-body"><div v-if="formError" class="alert alert-danger">{{ formError }}</div><div class="row g-3"><div class="col-12"><label class="form-label" for="goods-receipt-item-receipt">Goods receipt</label><select id="goods-receipt-item-receipt" v-model="form.goods_receipt_id" class="form-select" required :disabled="Boolean(editingId)" @change="form.purchase_order_item_id = ''"><option value="">Select draft goods receipt</option><option v-for="receipt in options.goods_receipts.filter((entry) => entry.status === 'draft')" :key="receipt.id" :value="String(receipt.id)">{{ receipt.grn_no }} · {{ receipt.purchase_order?.po_no }}</option></select><div v-if="fieldErrors.goods_receipt_id" class="invalid-feedback d-block">{{ fieldErrors.goods_receipt_id[0] }}</div></div><div class="col-12"><label class="form-label" for="goods-receipt-item-material">Purchase-order material</label><select id="goods-receipt-item-material" v-model="form.purchase_order_item_id" class="form-select" required :disabled="!selectedReceipt || Boolean(editingId)"><option value="">Select material</option><option v-for="poItem in receiptItems" :key="poItem.id" :value="String(poItem.id)">{{ materialLabel(poItem) }} · ordered {{ poItem.ordered_qty }}</option></select><div v-if="fieldErrors.purchase_order_item_id" class="invalid-feedback d-block">{{ fieldErrors.purchase_order_item_id[0] }}</div></div><div class="col-md-4"><label class="form-label" for="gri-received">Received quantity</label><input id="gri-received" v-model.number="form.received_qty" class="form-control" type="number" min="0.001" step="0.001" required><div v-if="fieldErrors.received_qty" class="invalid-feedback d-block">{{ fieldErrors.received_qty[0] }}</div></div><div class="col-md-4"><label class="form-label" for="gri-accepted">Accepted quantity</label><input id="gri-accepted" v-model.number="form.accepted_qty" class="form-control" type="number" min="0" step="0.001"><div v-if="fieldErrors.accepted_qty" class="invalid-feedback d-block">{{ fieldErrors.accepted_qty[0] }}</div></div><div class="col-md-4"><label class="form-label" for="gri-rejected">Rejected quantity</label><input id="gri-rejected" v-model.number="form.rejected_qty" class="form-control" type="number" min="0" step="0.001"><div v-if="fieldErrors.rejected_qty" class="invalid-feedback d-block">{{ fieldErrors.rejected_qty[0] }}</div></div><div class="col-12"><label class="form-label" for="gri-remarks">Remarks</label><textarea id="gri-remarks" v-model.trim="form.remarks" class="form-control" rows="2" maxlength="255"></textarea></div></div></div><div class="card-footer d-flex justify-content-end gap-2"><button class="btn btn-outline-secondary" type="button" :disabled="saving" @click="closeForm">Cancel</button><button class="btn btn-primary" type="submit" :disabled="saving">{{ saving ? 'Saving...' : 'Save item' }}</button></div></form></section></div>
  </section>
</template>

<style scoped>
.modal-backdrop-custom { background: rgb(20 30 40 / 55%); display: grid; inset: 0; overflow-y: auto; padding: 1rem; place-items: center; position: fixed; z-index: 1050; }
.receipt-item-dialog { max-height: calc(100vh - 2rem); overflow-y: auto; width: min(100%, 700px); }
.gri-stat-icon { align-items: center; background: #f2eafb; border-radius: .8rem; color: #854bb0; display: inline-flex; flex: 0 0 auto; font-size: 1.35rem; height: 2.75rem; justify-content: center; width: 2.75rem; }
.gri-success { background: #e7f8ef; color: #2dce89; }
.gri-warning { background: #fff3dc; color: #fb6340; }
.gri-empty-icon { color: #77738d; display: block; font-size: 2rem; margin: 0 auto .75rem; }
</style>
