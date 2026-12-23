<template>
  <div v-if="isEmbedded" class="fg-embedded">
    <FinishedGoodsReceipts />
  </div>
  <div v-else class="g-sidenav-show fg-shell">
    <aside class="sidenav navbar navbar-vertical navbar-expand-xs border-radius-xl fixed-start ms-2 bg-white my-2 fg-sidenav" :class="{ 'fg-sidenav-open': sidebarOpen }">
      <div class="sidenav-header">
        <a class="navbar-brand px-4 py-3 m-0 fg-brand" href="/">
          <span class="material-symbols-rounded fg-brand-icon">checkroom</span>
          <span class="ms-2 text-sm text-dark">Clothify</span>
        </a>
      </div>
      <hr class="horizontal dark mt-0 mb-2">
      <div class="collapse navbar-collapse !visible w-auto">
        <ul class="navbar-nav">
          <li class="nav-item">
            <span class="nav-link fg-nav-section">Production</span>
          </li>
          <li class="nav-item">
            <a class="nav-link fg-nav-link active" href="#finished-goods" aria-current="page">
              <span class="material-symbols-rounded">inventory_2</span>
              <span class="nav-link-text ms-1">Finished Goods</span>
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
            <div class="text-sm text-secondary">Production / Finished Goods</div>
            <h1 class="h5 font-weight-bolder mb-0">Finished Goods</h1>
          </div>
        </div>
      </nav>
      <div id="finished-goods" class="container-fluid py-4">
        <FinishedGoodsReceipts />
      </div>
    </main>
  </div>
</template>

<script>
import FinishedGoodsReceipts from './components/FinishedGoodsReceipts.vue'

export default {
  name: 'App',
  data() {
    return {
      isEmbedded: new URLSearchParams(window.location.search).has('embedded'),
      sidebarOpen: false
    }
  },
  components: {
    FinishedGoodsReceipts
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
  color: #a36ec7;
  font-size: 24px;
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
}

.fg-nav-link.active,
.fg-nav-link.active:hover {
  background-color: #a36ec7;
  color: #fff;
  box-shadow: 0 4px 12px rgb(163 110 199 / 25%);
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
