<template>
  <section class="public-container product-detail-page">
    <p v-if="loading" class="product-detail-state" role="status">Loading product details…</p>
    <div v-else-if="error" class="product-detail-state product-detail-state--error" role="alert">
      <h1>Product unavailable</h1>
      <p>{{ error }}</p>
      <router-link :to="{ name: 'public.products' }">Return to products</router-link>
    </div>
    <template v-else-if="product">
      <nav class="product-detail-breadcrumb" aria-label="Breadcrumb">
        <router-link :to="{ name: 'public.products' }">Products</router-link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{{ product.product_name }}</span>
      </nav>

      <div class="product-detail-layout">
        <div class="product-gallery">
          <div v-if="selectedImage" class="product-gallery__main">
            <img :src="selectedImage.url" :alt="selectedImage.alt_text || product.product_name">
          </div>
          <div v-else class="product-gallery__placeholder" role="img" :aria-label="`${product.product_name} image placeholder`">
            Product image placeholder
          </div>
          <div v-if="product.images.length > 1" class="product-gallery__thumbnails" aria-label="Product image gallery">
            <button
              v-for="(image, index) in product.images"
              :key="image.url"
              type="button"
              :class="{ 'is-selected': selectedImageIndex === index }"
              :aria-label="`Show product image ${index + 1}`"
              :aria-pressed="selectedImageIndex === index"
              @click="selectedImageIndex = index"
            >
              <img :src="image.url" :alt="image.alt_text || `${product.product_name} image ${index + 1}`" loading="lazy">
            </button>
          </div>
        </div>

        <div class="product-detail-copy">
          <p class="product-detail-eyebrow">{{ product.category_label }} · {{ product.fabric_label }}</p>
          <h1>{{ product.product_name }}</h1>
          <p v-if="product.description" class="product-detail-description">{{ product.description }}</p>

          <dl class="product-specifications">
            <div>
              <dt>Minimum order quantity</dt>
              <dd>{{ product.moq }}</dd>
            </div>
            <div>
              <dt>Fabric</dt>
              <dd>{{ product.fabric_label }}</dd>
            </div>
            <div>
              <dt>Available sizes</dt>
              <dd>{{ product.sizes.length ? product.sizes.join(', ') : 'Details available on request' }}</dd>
            </div>
            <div>
              <dt>Available colors</dt>
              <dd>{{ product.colors.length ? product.colors.join(', ') : 'Details available on request' }}</dd>
            </div>
          </dl>

          <div class="product-detail-actions">
            <router-link class="product-detail-button" :to="{ name: 'public.contact', query: { type: 'quote', product: product.slug }, hash: '#quote-request' }">
              Request a Quote
            </router-link>
            <router-link class="product-detail-contact" :to="{ name: 'public.contact' }">Contact us</router-link>
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<script>
import api from '../../api'

export default {
  name: 'ProductDetailsView',
  data() {
    return {
      product: null,
      selectedImageIndex: 0,
      loading: true,
      error: ''
    }
  },
  computed: {
    selectedImage() {
      if (!this.product || !this.product.images.length) {
        return null
      }

      return this.product.images[this.selectedImageIndex] || this.product.images[0]
    }
  },
  watch: {
    '$route.params.slug'() {
      this.loadProduct()
    }
  },
  created() {
    this.loadProduct()
  },
  methods: {
    async loadProduct() {
      this.loading = true
      this.error = ''
      this.product = null
      this.selectedImageIndex = 0

      try {
        const response = await api.get(`/public/products/${encodeURIComponent(this.$route.params.slug)}`)
        this.product = response.data.data
      } catch (error) {
        this.error = error.response && error.response.status === 404
          ? 'This product is no longer available.'
          : 'Product details are temporarily unavailable. Please try again.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.product-detail-page {
  min-height: 60vh;
  padding-bottom: 5rem;
  padding-top: 9.5rem;
}

.product-detail-state {
  background: var(--public-paper);
  border-radius: 0.65rem;
  color: var(--public-muted);
  line-height: 1.7;
  padding: 1.5rem;
}

.product-detail-state h1 {
  color: var(--public-ink);
  font-size: 1.6rem;
  margin: 0 0 0.4rem;
}

.product-detail-state p {
  margin: 0 0 0.5rem;
}

.product-detail-state a,
.product-detail-breadcrumb a,
.product-detail-contact {
  color: var(--public-orange);
  font-weight: 700;
}

.product-detail-breadcrumb {
  align-items: center;
  color: var(--public-muted);
  display: flex;
  flex-wrap: wrap;
  font-size: 0.82rem;
  gap: 0.55rem;
  margin-bottom: 1.5rem;
}

.product-detail-breadcrumb a,
.product-detail-contact {
  text-decoration: none;
}

.product-detail-layout {
  align-items: start;
  display: grid;
  gap: clamp(2rem, 5vw, 5rem);
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
}

.product-gallery__main,
.product-gallery__placeholder {
  align-items: center;
  aspect-ratio: 4 / 3;
  background: linear-gradient(140deg, #edf2f7, #dce5ef);
  border-radius: 0.7rem;
  color: var(--public-muted);
  display: flex;
  justify-content: center;
  overflow: hidden;
}

.product-gallery__main img {
  height: 100%;
  object-fit: contain;
  width: 100%;
}

.product-gallery__thumbnails {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  margin-top: 0.8rem;
}

.product-gallery__thumbnails button {
  aspect-ratio: 1;
  background: #fff;
  border: 2px solid transparent;
  border-radius: 0.4rem;
  cursor: pointer;
  overflow: hidden;
  padding: 0;
  width: 4.5rem;
}

.product-gallery__thumbnails button.is-selected {
  border-color: var(--public-orange);
}

.product-gallery__thumbnails img {
  height: 100%;
  object-fit: cover;
  width: 100%;
}

.product-detail-eyebrow {
  color: var(--public-orange);
  font-size: 0.76rem;
  font-weight: 750;
  letter-spacing: 0.1em;
  margin: 0 0 0.7rem;
  text-transform: uppercase;
}

.product-detail-copy h1 {
  color: var(--public-ink);
  font-size: clamp(2rem, 4vw, 3.2rem);
  letter-spacing: -0.05em;
  line-height: 1.1;
  margin: 0;
}

.product-detail-description {
  color: var(--public-muted);
  line-height: 1.75;
  margin: 1rem 0 0;
  white-space: pre-line;
}

.product-specifications {
  border-bottom: 1px solid var(--public-line);
  border-top: 1px solid var(--public-line);
  margin: 1.5rem 0;
}

.product-specifications > div {
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(8rem, 0.8fr) minmax(0, 1.2fr);
  padding: 0.9rem 0;
}

.product-specifications > div + div {
  border-top: 1px solid var(--public-line);
}

.product-specifications dt {
  color: var(--public-muted);
  font-size: 0.82rem;
}

.product-specifications dd {
  color: var(--public-ink);
  font-size: 0.88rem;
  font-weight: 700;
  margin: 0;
}

.product-detail-actions {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.product-detail-button {
  background: var(--public-accent);
  border-radius: 999px;
  color: var(--public-navy);
  font-size: 0.88rem;
  font-weight: 750;
  padding: 0.85rem 1.15rem;
  text-decoration: none;
}

@media (max-width: 760px) {
  .product-detail-page {
    padding-top: 8rem;
  }

  .product-detail-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 440px) {
  .product-specifications > div {
    grid-template-columns: 1fr;
    gap: 0.25rem;
  }
}
</style>
