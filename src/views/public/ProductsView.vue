<template>
  <section class="public-container catalog-page">
    <header class="catalog-page__header">
      <p class="catalog-eyebrow">Clothify catalog</p>
      <h1>Products</h1>
      <p>Browse published apparel and filter by category, fabric, size, or color.</p>
    </header>

    <form class="catalog-filters" aria-label="Filter products" @submit.prevent="applyFilters">
      <label>
        <span>Category</span>
        <select v-model="filters.category">
          <option value="">All categories</option>
          <option v-for="category in options.categories" :key="category.value" :value="category.value">
            {{ category.label }}
          </option>
        </select>
      </label>
      <label>
        <span>Fabric</span>
        <select v-model="filters.fabric">
          <option value="">All fabrics</option>
          <option v-for="fabric in options.fabrics" :key="fabric.value" :value="fabric.value">
            {{ fabric.label }}
          </option>
        </select>
      </label>
      <label>
        <span>Size</span>
        <select v-model="filters.size">
          <option value="">All sizes</option>
          <option v-for="size in options.sizes" :key="size" :value="size">{{ size }}</option>
        </select>
      </label>
      <label>
        <span>Color</span>
        <select v-model="filters.color">
          <option value="">All colors</option>
          <option v-for="color in options.colors" :key="color" :value="color">{{ color }}</option>
        </select>
      </label>
      <div class="catalog-filters__actions">
        <button class="catalog-button" type="submit">Apply filters</button>
        <button class="catalog-button catalog-button--quiet" type="button" @click="clearFilters">Clear</button>
      </div>
    </form>

    <p v-if="optionsError" class="catalog-notice" role="status">{{ optionsError }}</p>
    <p v-if="loading" class="catalog-notice" role="status">Loading products…</p>
    <div v-else-if="error" class="catalog-notice catalog-notice--error" role="alert">
      <p>{{ error }}</p>
      <button class="catalog-button" type="button" @click="loadProducts">Try again</button>
    </div>
    <div v-else-if="products.length === 0" class="catalog-empty" role="status">
      <h2>No products found</h2>
      <p>Try changing or clearing the selected filters.</p>
    </div>
    <template v-else>
      <div class="catalog-grid">
        <article v-for="product in products" :key="product.slug" class="catalog-card">
          <router-link class="catalog-card__image" :to="{ name: 'public.product-detail', params: { slug: product.slug } }">
            <img
              v-if="product.images.length"
              :src="product.images[0].url"
              :alt="product.images[0].alt_text || product.product_name"
              loading="lazy"
            >
            <span v-else role="img" :aria-label="`${product.product_name} image placeholder`">Product image placeholder</span>
          </router-link>
          <div class="catalog-card__body">
            <p class="catalog-card__category">{{ product.category_label }} <span aria-hidden="true">·</span> {{ product.fabric_label }}</p>
            <h2>
              <router-link :to="{ name: 'public.product-detail', params: { slug: product.slug } }">
                {{ product.product_name }}
              </router-link>
            </h2>
            <p class="catalog-card__specs">MOQ: {{ product.moq }} · {{ product.sizes.length }} available sizes</p>
            <router-link class="catalog-card__link" :to="{ name: 'public.product-detail', params: { slug: product.slug } }">
              View details <span aria-hidden="true">→</span>
            </router-link>
          </div>
        </article>
      </div>

      <nav v-if="pagination && pagination.last_page > 1" class="catalog-pagination" aria-label="Product pages">
        <button type="button" :disabled="pagination.current_page <= 1" @click="goToPage(pagination.current_page - 1)">
          Previous
        </button>
        <span aria-live="polite">Page {{ pagination.current_page }} of {{ pagination.last_page }}</span>
        <button type="button" :disabled="pagination.current_page >= pagination.last_page" @click="goToPage(pagination.current_page + 1)">
          Next
        </button>
      </nav>
    </template>
  </section>
</template>

<script>
import api from '../../api'

export default {
  name: 'ProductsView',
  data() {
    return {
      filters: {
        category: '',
        fabric: '',
        size: '',
        color: ''
      },
      options: {
        categories: [],
        fabrics: [],
        sizes: [],
        colors: []
      },
      products: [],
      pagination: null,
      loading: true,
      error: '',
      optionsError: ''
    }
  },
  watch: {
    '$route.query': {
      immediate: true,
      handler(query) {
        this.filters = {
          category: this.queryValue(query.category),
          fabric: this.queryValue(query.fabric),
          size: this.queryValue(query.size),
          color: this.queryValue(query.color)
        }
        this.loadProducts(this.queryValue(query.page))
      }
    }
  },
  created() {
    this.loadOptions()
  },
  methods: {
    queryValue(value) {
      return typeof value === 'string' ? value : ''
    },
    async loadOptions() {
      try {
        const response = await api.get('/public/products/options')
        this.options = response.data.data
      } catch {
        this.optionsError = 'Filter options are temporarily unavailable.'
      }
    },
    async loadProducts(pageValue) {
      this.loading = true
      this.error = ''

      const page = Number(pageValue) > 0 ? Number(pageValue) : 1
      const params = { per_page: 12, page }

      Object.keys(this.filters).forEach((key) => {
        if (this.filters[key]) {
          params[key] = this.filters[key]
        }
      })

      try {
        const response = await api.get('/public/products', { params })
        this.products = response.data.data
        this.pagination = response.data.meta
      } catch {
        this.products = []
        this.pagination = null
        this.error = 'Products are temporarily unavailable. Please try again.'
      } finally {
        this.loading = false
      }
    },
    applyFilters() {
      const query = {}

      Object.keys(this.filters).forEach((key) => {
        if (this.filters[key]) {
          query[key] = this.filters[key]
        }
      })

      this.$router.replace({ name: 'public.products', query })
    },
    clearFilters() {
      this.$router.replace({ name: 'public.products' })
    },
    goToPage(page) {
      const query = { page: String(page) }

      Object.keys(this.filters).forEach((key) => {
        if (this.filters[key]) {
          query[key] = this.filters[key]
        }
      })

      this.$router.push({ name: 'public.products', query })
    }
  }
}
</script>

<style scoped>
.catalog-page {
  padding-bottom: 5rem;
  padding-top: 9.5rem;
}

.catalog-page__header {
  margin-bottom: 2rem;
}

.catalog-eyebrow {
  color: var(--public-orange);
  font-size: 0.72rem;
  font-weight: 750;
  letter-spacing: 0.14em;
  margin: 0 0 0.5rem;
  text-transform: uppercase;
}

.catalog-page__header h1 {
  color: var(--public-ink);
  font-size: clamp(2.2rem, 5vw, 3.7rem);
  letter-spacing: -0.05em;
  margin: 0;
}

.catalog-page__header > p:last-child {
  color: var(--public-muted);
  line-height: 1.7;
  margin: 0.75rem 0 0;
  max-width: 650px;
}

.catalog-filters {
  align-items: end;
  background: var(--public-paper);
  border: 1px solid var(--public-line);
  border-radius: 0.7rem;
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 2rem;
  padding: 1.2rem;
}

.catalog-filters label {
  color: var(--public-ink);
  display: grid;
  font-size: 0.78rem;
  font-weight: 700;
  gap: 0.4rem;
}

.catalog-filters select {
  background: #fff;
  border: 1px solid #cbd4de;
  border-radius: 0.35rem;
  color: var(--public-ink);
  font: inherit;
  min-height: 2.7rem;
  padding: 0.4rem 0.55rem;
}

.catalog-filters__actions {
  display: flex;
  gap: 0.5rem;
  grid-column: 1 / -1;
}

.catalog-button,
.catalog-pagination button {
  background: var(--public-navy);
  border: 1px solid var(--public-navy);
  border-radius: 999px;
  color: #fff;
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 700;
  min-height: 2.65rem;
  padding: 0.6rem 1rem;
}

.catalog-button--quiet {
  background: #fff;
  color: var(--public-navy);
}

.catalog-notice,
.catalog-empty {
  background: var(--public-paper);
  border-radius: 0.65rem;
  color: var(--public-muted);
  line-height: 1.7;
  margin: 0;
  padding: 1.5rem;
}

.catalog-notice--error {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: space-between;
}

.catalog-notice--error p,
.catalog-empty p {
  margin: 0;
}

.catalog-empty h2 {
  color: var(--public-ink);
  font-size: 1.2rem;
  margin: 0 0 0.4rem;
}

.catalog-grid {
  display: grid;
  gap: 1.2rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.catalog-card {
  border: 1px solid var(--public-line);
  border-radius: 0.7rem;
  min-width: 0;
  overflow: hidden;
}

.catalog-card__image {
  align-items: center;
  aspect-ratio: 4 / 3;
  background: linear-gradient(140deg, #edf2f7, #dce5ef);
  color: var(--public-muted);
  display: flex;
  justify-content: center;
  text-decoration: none;
}

.catalog-card__image img {
  height: 100%;
  object-fit: cover;
  width: 100%;
}

.catalog-card__body {
  padding: 1rem;
}

.catalog-card__category,
.catalog-card__specs {
  color: var(--public-muted);
  font-size: 0.78rem;
  margin: 0;
}

.catalog-card__body h2 {
  font-size: 1.15rem;
  margin: 0.45rem 0;
}

.catalog-card__body h2 a {
  color: var(--public-ink);
  text-decoration: none;
}

.catalog-card__link {
  color: var(--public-orange);
  display: inline-flex;
  font-size: 0.84rem;
  font-weight: 750;
  gap: 0.4rem;
  margin-top: 1rem;
  text-decoration: none;
}

.catalog-pagination {
  align-items: center;
  color: var(--public-muted);
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
}

.catalog-pagination button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

@media (max-width: 900px) {
  .catalog-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 620px) {
  .catalog-page {
    padding-top: 8rem;
  }

  .catalog-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 0.9rem;
  }

  .catalog-grid {
    grid-template-columns: 1fr;
  }
}
</style>
