<template>
  <router-view v-if="!isErpRoute" />
  <div v-else-if="isEmbedded" class="fg-embedded">
    <FinishedGoodsReceipts v-if="activeSection === 'finished-goods'" />
    <GoodsReceipts v-else-if="activeSection === 'goods-receipts'" />
    <GoodsReceiptItems v-else-if="activeSection === 'goods-receipts-items'" />
    <PackingCartons v-else-if="activeSection === 'packing-cartons'" />
    <PackingCartonItems v-else-if="activeSection === 'packing-carton-items'" />
    <SalesReturn v-else-if="activeSection === 'sales-returns'" />
    <SalesReturnItem v-else-if="activeSection === 'sales-returns-items'" />
    <SupplierPayments v-else-if="activeSection === 'supplier-payments'" />
    <CustomerPayments v-else-if="activeSection === 'customer-payments'" />
  </div>
  <div v-else class="g-sidenav-show fg-shell">
    <aside class="sidenav navbar navbar-vertical navbar-expand-xs border-radius-xl fixed-start ms-2 bg-white my-2 fg-sidenav" :class="{ 'fg-sidenav-open': sidebarOpen }">
      <div class="sidenav-header">
        <a class="navbar-brand px-4 py-3 m-0 fg-brand" href="/">
          <img :src="logo" alt="FabricFlow logo">
          <span class="ms-2 text-sm text-dark">FabricFlow</span>
        </a>
      </div>
      <hr class="horizontal dark mt-0 mb-2">
      <div class="collapse navbar-collapse !visible w-auto">
        <ul class="navbar-nav">
         
          <li class="nav-item">
            <a class="nav-link fg-nav-link" :href="dashboardUrl">
              <span class="material-symbols-rounded" aria-hidden="true">space_dashboard</span>
              <span class="nav-link-text ms-1">Dashboard</span>
            </a>
          </li>
          
          
          <!-- <li class="nav-item">
            <a class="nav-link fg-nav-link" :href="websiteUrl" target="_blank" rel="noopener noreferrer">
              <span class="material-symbols-rounded" aria-hidden="true">open_in_new</span>
              <span class="nav-link-text ms-1">Visit Website</span>
            </a>
          </li> -->
        
          <li class="nav-item">
            <a
              class="nav-link fg-nav-link"
              :class="{ active: activeSection === 'finished-goods' }"
              href="/finished-goods"
              :aria-current="activeSection === 'finished-goods' ? 'page' : null"
            >
              <span class="material-symbols-rounded" aria-hidden="true">inventory_2</span>
              <span class="nav-link-text ms-1">Finished Goods</span>
            </a>
          </li>
          <li class="nav-item">
            <a
              class="nav-link fg-nav-link"
              :class="{ active: activeSection === 'goods-receipts' }"
              href="/goods-receipts"
              :aria-current="activeSection === 'goods-receipts' ? 'page' : null"
            >
              <span class="material-symbols-rounded" aria-hidden="true">move_to_inbox</span>
              <span class="nav-link-text ms-1">Goods Receipts</span>
            </a>
          </li>
           <li class="nav-item">
            <a
              class="nav-link fg-nav-link"
              :class="{ active: activeSection === 'goods-receipts-items' }"
              href="/goods-receipts-items"
              :aria-current="activeSection === 'goods-receipts-items' ? 'page' : null"
            >
              <span class="material-symbols-rounded" aria-hidden="true">list_alt</span>
              <span class="nav-link-text ms-1">Goods Receipt Items</span>
            </a>
          </li>
          <li class="nav-item">
            <a
              class="nav-link fg-nav-link"
              :class="{ active: activeSection === 'packing-cartons' }"
              href="/packing-cartons"
              :aria-current="activeSection === 'packing-cartons' ? 'page' : null"
            >
              <span class="material-symbols-rounded" aria-hidden="true">local_shipping</span>
              <span class="nav-link-text ms-1">Packing Cartons</span>
            </a>
          </li>
          <li class="nav-item">
            <a
              class="nav-link fg-nav-link"
              :class="{ active: activeSection === 'packing-carton-items' }"
              href="/packing-carton-items"
              :aria-current="activeSection === 'packing-carton-items' ? 'page' : null"
            >
              <span class="material-symbols-rounded" aria-hidden="true">view_in_ar</span>
              <span class="nav-link-text ms-1">Packing Carton Items</span>
            </a>
          </li>
          <li class="nav-item">
            <a
              class="nav-link fg-nav-link"
              :class="{ active: activeSection === 'sales-returns' }"
              href="/sales-returns"
              :aria-current="activeSection === 'sales-returns' ? 'page' : null"
            >
              <span class="material-symbols-rounded" aria-hidden="true">assignment_return</span>
              <span class="nav-link-text ms-1">Sales Returns</span>
            </a>
          </li>
          <li class="nav-item">
            <a
              class="nav-link fg-nav-link"
              :class="{ active: activeSection === 'sales-returns-items' }"
              href="/sales-returns-items"
              :aria-current="activeSection === 'sales-returns-items' ? 'page' : null"
            >
              <span class="material-symbols-rounded" aria-hidden="true">list_alt</span>
              <span class="nav-link-text ms-1">Sales Return Items</span>
            </a>
          </li>
          <li class="nav-item">
            <a
              class="nav-link fg-nav-link"
              :class="{ active: activeSection === 'supplier-payments' }"
              href="/supplier-payments"
              :aria-current="activeSection === 'supplier-payments' ? 'page' : null"
            >
              <span class="material-symbols-rounded" aria-hidden="true">payments</span>
              <span class="nav-link-text ms-1">Supplier Payments</span>
            </a>
          </li>
          <li class="nav-item">
            <a
              class="nav-link fg-nav-link"
              :class="{ active: activeSection === 'customer-payments' }"
              href="/customer-payments"
              :aria-current="activeSection === 'customer-payments' ? 'page' : null"
            >
              <span class="material-symbols-rounded" aria-hidden="true">payments</span>
              <span class="nav-link-text ms-1">Customer Payments</span>
            </a>
          </li>
        </ul>
      </div>
    </aside>

    <button
      v-if="sidebarOpen"
      class="fg-sidenav-backdrop"
      type="button"
      aria-label="Close navigation"
      @click="sidebarOpen = false"
    ></button>

    <main class="main-content position-relative max-height-vh-100 h-100 border-radius-lg fg-main">
      <nav class="navbar navbar-main navbar-expand-lg px-0 mx-4 shadow-none border-radius-xl fg-topbar">
        <div class="container-fluid py-1 px-3">
          <button
            class="btn btn-link text-dark p-0 mb-0 fg-mobile-toggle"
            type="button"
            aria-label="Open navigation"
            @click="sidebarOpen = !sidebarOpen"
          >
            <span class="material-symbols-rounded">menu</span>
          </button>
          <div class="ms-2">
            <div class="text-sm text-secondary">{{ pageSubtitle }}</div>
            <h1 class="h5 font-weight-bolder mb-0">{{ pageTitle }}</h1>
          </div>
        </div>
      </nav>
      <div class="container-fluid py-4">
        <FinishedGoodsReceipts v-if="activeSection === 'finished-goods'" />
        <GoodsReceipts v-else-if="activeSection === 'goods-receipts'" />
        <GoodsReceiptItems v-else-if="activeSection === 'goods-receipts-items'" />
        <PackingCartons v-else-if="activeSection === 'packing-cartons'" />
        <PackingCartonItems v-else-if="activeSection === 'packing-carton-items'" />
        <SalesReturn v-else-if="activeSection === 'sales-returns'" />
        <SalesReturnItem v-else-if="activeSection === 'sales-returns-items'" />
        <SupplierPayments v-else-if="activeSection === 'supplier-payments'" />
        <CustomerPayments v-else-if="activeSection === 'customer-payments'" />
      </div>
    </main>
  </div>
</template>

<script>
import logo from './assets/logo.png'
import FinishedGoodsReceipts from './components/FinishedGoodsReceipts.vue'
import GoodsReceipts from './components/GoodsReceipts.vue'
import GoodsReceiptItems from './components/GoodsReceiptItems.vue'
import PackingCartons from './components/PackingCartons.vue'
import PackingCartonItems from './components/PackingCartonItems.vue'
import SalesReturn from './components/SalesReturn.vue'
import SalesReturnItem from './components/SalesReturnItem.vue'
import SupplierPayments from './components/SupplierPayments.vue'
import CustomerPayments from './components/CustomerPayment.vue'


export default {
  name: 'App',
  data() {
    const pathname = window.location.pathname.replace(/\/+$/, '')

    return {
      logo,
      isEmbedded: new URLSearchParams(window.location.search).has('embedded'),
      activeSection: pathname.endsWith('/supplier-payments')
        ? 'supplier-payments'
        : pathname.endsWith('/customer-payments')
          ? 'customer-payments'
          : pathname.endsWith('/sales-returns-items')
            ? 'sales-returns-items'
            : pathname.endsWith('/sales-returns')
              ? 'sales-returns'
              : pathname.endsWith('/goods-receipts-items')
            ? 'goods-receipts-items'
            : pathname.endsWith('/goods-receipts')
            ? 'goods-receipts'
            : pathname.endsWith('/packing-carton-items')
              ? 'packing-carton-items'
              : pathname.endsWith('/packing-cartons')
                ? 'packing-cartons'
                : 'finished-goods',
      sidebarOpen: false
    }
  },
  mounted() {
    if (this.isErpRoute) {
      document.title = `Clothify | ${this.pageTitle}`
    }
  },
  computed: {
    isErpRoute() {
      const pathname = window.location.pathname.replace(/\/+$/, '') || '/'

      return [
        '/finished-goods',
        '/goods-receipts',
        '/goods-receipts-items',
        '/packing-cartons',
        '/packing-carton-items',
        '/sales-returns',
        '/sales-returns-items',
        '/supplier-payments',
        '/customer-payments'
      ].includes(pathname)
    },
    pageTitle() {
      return {
        'finished-goods': 'Finished Goods',
        'goods-receipts': 'Goods Receipts',
        'goods-receipts-items': 'Goods Receipt Items',
        'packing-cartons': 'Packing Cartons',
        'packing-carton-items': 'Packing Carton Items',
        'sales-returns': 'Sales Returns',
        'sales-returns-items': 'Sales Return Items',
        'supplier-payments': 'Supplier Payments',
        'customer-payments': 'Customer Payments'
      }[this.activeSection]
    },
    pageSubtitle() {
      return {
        'finished-goods': 'Production / Finished goods receipt records',
        'goods-receipts': 'Purchasing / Raw-material receipt records',
        'goods-receipts-items': 'Purchasing / Receipt material line records',
        'packing-cartons': 'Shipping / Carton-level packing records',
        'packing-carton-items': 'Shipping / Product lines packed into cartons',
        'sales-returns': 'Sales / Shipment-level return records',
        'sales-returns-items': 'Sales / Product quantities within each return',
        'supplier-payments': 'Purchasing / Supplier payment records',
        'customer-payments': 'Sales / Customer payment records'
      }[this.activeSection]
    },
    dashboardUrl() {
      return new URL('/home', process.env.VUE_APP_LARAVEL_URL || 'http://localhost:8000').href
    },
    websiteUrl() {
      return new URL('/', window.location.origin).href
    }
  },
  components: {
    FinishedGoodsReceipts,
    GoodsReceipts,
    GoodsReceiptItems,
    PackingCartons,
    PackingCartonItems,
    SalesReturn,
    SalesReturnItem,
    SupplierPayments,
    CustomerPayments
  }
}
</script>

<style>
body {
  background-color: #f8f7fb;
}

.fg-shell,
.fg-embedded {
  min-height: 100vh;
}

.fg-sidenav {
  width: 15.625rem;
  z-index: 1031;
}

.fg-brand {
  align-items: center;
  display: inline-flex;
}

.fg-brand-icon {
  color: #655b6a;
  height: 26px;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.7;
  width: 26px;
}

.fg-nav-section {
  color: #747187;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding-left: 1.5rem;
  text-transform: uppercase;
}

.fg-nav-link {
  align-items: center;
  border-radius: 0.75rem;
  display: flex;
  margin: 0 0.75rem;
  transition: background-color 0.2s ease, box-shadow 0.2s ease, color 0.2s ease;
}

.fg-nav-link:not(.active) {
  color: #344767 !important;
}

.fg-nav-link:not(.active) .material-symbols-rounded {
  color: #7b809a !important;
  opacity: 0.7;
}

.fg-nav-link:not(.active):hover,
.fg-nav-link:not(.active):focus-visible {
  background-color: #a36ec7 !important;
  color: #fff !important;
  box-shadow: 0 4px 12px rgb(163 110 199 / 25%);
}

.fg-nav-link:not(.active):hover .material-symbols-rounded,
.fg-nav-link:not(.active):hover .nav-link-text,
.fg-nav-link:not(.active):focus-visible .material-symbols-rounded,
.fg-nav-link:not(.active):focus-visible .nav-link-text {
  color: #fff !important;
  opacity: 1;
}

.fg-nav-link.active,
.fg-nav-link.active:hover {
  background-color: #a36ec7 !important;
  color: #fff !important;
  box-shadow: 0 4px 12px rgb(163 110 199 / 25%) !important;
}

.fg-nav-link.active .material-symbols-rounded,
.fg-nav-link.active .nav-link-text {
  color: #fff;
  opacity: 1;
}

.fg-main {
  padding-top: 0;
}

.fg-topbar {
  display: none !important;
}

.fg-mobile-toggle,
.fg-sidenav-backdrop {
  display: none;
}

.fg-embedded {
  padding: 1.5rem;
}

.crud-page {
  color: #29263d;
  padding-bottom: 1.5rem;
}

.crud-hero {
  align-items: center;
  background: #fff;
  border: 1px solid #e8e3f0;
  border-radius: 1rem;
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
  justify-content: space-between;
  padding: 1.5rem 1.75rem;
}

.crud-eyebrow {
  color: #8046b1;
  display: block;
  font-size: 0.67rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  margin-bottom: 0.45rem;
  text-transform: uppercase;
}

.crud-hero h1 {
  color: #28243b;
  font-size: clamp(1.45rem, 2.5vw, 1.9rem);
  font-weight: 700;
  letter-spacing: -0.035em;
}

.crud-hero p,
.crud-panel-header p {
  color: #77738d !important;
  font-size: 0.82rem;
}

.crud-page .btn-primary,
.crud-page .btn-primary:focus {
  background-color: #9c64c4 !important;
  border-color: #9c64c4 !important;
  box-shadow: 0 0.35rem 0.8rem rgb(128 70 177 / 18%);
  color: #fff !important;
}

.crud-page .btn-primary:hover {
  background-color: #854bb0 !important;
  border-color: #854bb0 !important;
  box-shadow: 0 0.45rem 0.95rem rgb(128 70 177 / 24%);
  transform: translateY(-1px);
}

.crud-page .btn-outline-primary {
  border-color: #9c64c4 !important;
  color: #8046b1 !important;
}

.crud-page .btn-outline-primary:hover {
  background-color: #9c64c4 !important;
  color: #fff !important;
}

.crud-stat-card,
.crud-panel {
  background: #fff;
  border: 1px solid #e8e3f0 !important;
  border-radius: 1rem !important;
  box-shadow: 0 0.35rem 1.5rem rgb(41 38 61 / 3%) !important;
}

.crud-stat-card {
  height: 100%;
}

.crud-stat-card .card-body {
  align-items: center;
  display: flex;
  gap: 0.9rem;
  min-height: 6.85rem;
  padding: 1rem 1.15rem;
}

.crud-stat-icon {
  align-items: center;
  background: #f2eafb;
  border-radius: 0.8rem;
  color: #854bb0;
  display: inline-flex;
  flex: 0 0 auto;
  font-size: 1.35rem;
  height: 2.75rem;
  justify-content: center;
  width: 2.75rem;
}

.crud-stat-label {
  color: #77738d;
  font-size: 0.63rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  margin-bottom: 0.25rem;
  text-transform: uppercase;
}

.crud-stat-value {
  color: #29263d;
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.2;
  margin: 0;
}

.crud-panel {
  overflow: hidden;
}

.crud-panel-header {
  align-items: center;
  border-bottom: 1px solid #eeeaf4;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: space-between;
  padding: 1.15rem 1.4rem;
}

.crud-panel-header h2 {
  color: #2b273f;
  font-size: 1.05rem;
  font-weight: 650;
  margin: 0 0 0.25rem;
}

.crud-panel-header p {
  margin: 0;
}

.crud-record-count {
  background: #f2eafb;
  border-radius: 999px;
  color: #7541a0;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.4rem 0.7rem;
}

.crud-page .crud-table {
  color: #37334a;
  margin: 0;
  min-width: 760px;
}

.crud-page .crud-table thead th {
  background: #faf9fc;
  border-bottom: 1px solid #eeeaf4;
  color: #77738d;
  font-size: 0.63rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 0.85rem 0.8rem;
  text-transform: uppercase;
  white-space: nowrap;
}

.crud-page .crud-table tbody td {
  border-color: #f0edf5;
  font-size: 0.8rem;
  padding: 0.9rem 0.8rem;
  vertical-align: middle;
}

.crud-page .crud-table tbody tr:last-child td {
  border-bottom: 0;
}

.crud-page .crud-table tbody tr:hover > * {
  background-color: #fcfbfe;
}

.crud-page .crud-table .badge {
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 600;
  padding: 0.42rem 0.65rem;
}

.crud-page .crud-table .btn-sm {
  align-items: center;
  display: inline-flex;
  gap: 0.3rem;
}

.crud-table-icon {
  font-size: 1rem;
  line-height: 1;
}

.crud-loading,
.crud-empty {
  color: #77738d;
  padding: 2.75rem 1rem;
  text-align: center;
}

.crud-pagination {
  align-items: center;
  background: #fff;
  border: 1px solid #e8e3f0;
  border-radius: 0.85rem;
  color: #77738d;
  display: flex;
  font-size: 0.78rem;
  justify-content: space-between;
  margin-top: 1rem;
  padding: 0.75rem 1rem;
}

.crud-dialog {
  border: 1px solid #e8e3f0 !important;
  border-radius: 1rem !important;
}

.crud-dialog .card-header,
.crud-dialog .card-footer {
  background: #fff;
  border-color: #eeeaf4;
  padding: 1rem 1.25rem;
}

.crud-dialog .card-body {
  padding: 1.25rem;
}

.crud-dialog .form-label {
  color: #444057;
  font-size: 0.78rem;
  font-weight: 600;
}

.crud-dialog .form-control,
.crud-dialog .form-select {
  border-color: #e2dce9;
  border-radius: 0.55rem;
  min-height: 2.65rem;
}

.crud-dialog .form-control:focus,
.crud-dialog .form-select:focus {
  border-color: #b38bd1;
  box-shadow: 0 0 0 0.2rem rgb(156 100 196 / 12%);
}

@media (max-width: 1199.98px) {
  .fg-topbar {
    display: block !important;
  }

  .fg-sidenav {
    margin-left: 0.5rem !important;
    transform: translateX(-110%);
    transition: transform 0.2s ease;
  }

  .fg-sidenav.fg-sidenav-open {
    transform: translateX(0);
  }

  .fg-main {
    margin-left: 0 !important;
    padding-top: 0.5rem;
  }

  .fg-mobile-toggle {
    align-items: center;
    display: inline-flex;
  }

  .fg-sidenav-backdrop {
    background: rgb(20 30 40 / 45%);
    border: 0;
    display: block;
    inset: 0;
    position: fixed;
    z-index: 1030;
  }
}

@media (max-width: 575.98px) {
  .fg-embedded {
    padding: 0.75rem;
  }

  .crud-hero {
    align-items: flex-start;
    padding: 1.25rem;
  }

  .crud-hero > .btn {
    width: 100%;
    justify-content: center;
  }

  .crud-panel-header {
    padding: 1rem;
  }

  .crud-pagination {
    gap: 0.75rem;
  }
}
</style>
