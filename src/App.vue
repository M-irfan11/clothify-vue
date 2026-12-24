<template>
  <div v-if="isEmbedded" class="fg-embedded">
    <FinishedGoodsReceipts v-if="activeSection === 'finished-goods'" />
    <PackingCartons v-else-if="activeSection === 'packing-cartons'" />
    <PackingCartonItems v-else />
  </div>
  <div v-else class="g-sidenav-show fg-shell">
    <aside class="sidenav navbar navbar-vertical navbar-expand-xs border-radius-xl fixed-start ms-2 bg-white my-2 fg-sidenav" :class="{ 'fg-sidenav-open': sidebarOpen }">
      <div class="sidenav-header">
        <a class="navbar-brand px-4 py-3 m-0 fg-brand" href="/">
          <svg class="fg-brand-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 3h8v8H3zM13 3h8v8h-8zM7 11v10h10V11M5 7l2-2 2 2m4 0 2-2 2 2m-5 8 2 2 2-2" />
          </svg>
          <span class="ms-2 text-sm text-dark">FabricFlow</span>
        </a>
      </div>
      <hr class="horizontal dark mt-0 mb-2">
      <div class="collapse navbar-collapse !visible w-auto">
        <ul class="navbar-nav">
          <li class="nav-item">
            <a class="nav-link fg-nav-link" :href="dashboardUrl">
              <span class="material-symbols-rounded">dashboard</span>
              <span class="nav-link-text ms-1">Dashboard</span>
            </a>
          </li>
        
          <li class="nav-item">
            <a
              class="nav-link fg-nav-link"
              :class="{ active: activeSection === 'finished-goods' }"
              href="/finished-goods"
              :aria-current="activeSection === 'finished-goods' ? 'page' : null"
            >
              <span class="material-symbols-rounded">inventory_2</span>
              <span class="nav-link-text ms-1">Finished Goods</span>
            </a>
          </li>
          <li class="nav-item">
            <a
              class="nav-link fg-nav-link"
              :class="{ active: activeSection === 'packing-cartons' }"
              href="/packing-cartons"
              :aria-current="activeSection === 'packing-cartons' ? 'page' : null"
            >
              <span class="material-symbols-rounded">inventory_2</span>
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
              <span class="material-symbols-rounded">inventory_2</span>
              <span class="nav-link-text ms-1">Packing Carton Items</span>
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
      <nav class="navbar navbar-main navbar-expand-lg px-0 mx-4 shadow-none border-radius-xl">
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
            <div class="text-sm text-secondary">Production / {{ pageTitle }}</div>
            <h1 class="h5 font-weight-bolder mb-0">{{ pageTitle }}</h1>
          </div>
        </div>
      </nav>
      <div class="container-fluid py-4">
        <FinishedGoodsReceipts v-if="activeSection === 'finished-goods'" />
        <PackingCartons v-else-if="activeSection === 'packing-cartons'" />
        <PackingCartonItems v-else />
      </div>
    </main>
  </div>
</template>

<script>
import api from './api'
import FinishedGoodsReceipts from './components/FinishedGoodsReceipts.vue'
import PackingCartons from './components/PackingCartons.vue'
import PackingCartonItems from './components/PackingCartonItems.vue'

export default {
  name: 'App',
  data() {
    const pathname = window.location.pathname.replace(/\/+$/, '')

    return {
      isEmbedded: new URLSearchParams(window.location.search).has('embedded'),
      activeSection: pathname.endsWith('/packing-carton-items')
        ? 'packing-carton-items'
        : (pathname.endsWith('/packing-cartons') ? 'packing-cartons' : 'finished-goods'),
      sidebarOpen: false
    }
  },
  computed: {
    pageTitle() {
      return {
        'finished-goods': 'Finished Goods',
        'packing-cartons': 'Packing Cartons',
        'packing-carton-items': 'Packing Carton Items'
      }[this.activeSection]
    },
    dashboardUrl() {
      return new URL('/home', api.defaults.baseURL).href
    }
  },
  components: {
    FinishedGoodsReceipts,
    PackingCartons,
    PackingCartonItems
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
  padding-top: 1.25rem;
}

.fg-mobile-toggle,
.fg-sidenav-backdrop {
  display: none;
}

.fg-embedded {
  padding: 1.5rem;
}

@media (max-width: 1199.98px) {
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
}
</style>
