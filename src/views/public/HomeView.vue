<template>
  <div class="home-page">
    <section class="home-hero">
      <div class="public-container home-hero__grid">
        <div class="home-hero__copy">
          <p class="home-eyebrow">Wholesale · Corporate · Export</p>
          <h1>Make your next apparel idea <span>real.</span></h1>
          <p class="home-hero__description">
            Share your requirements with Clothify and start a conversation about your next order.
          </p>
          <div class="home-hero__actions">
            <router-link class="public-button public-button--yellow" :to="{ name: 'public.products' }">
              Explore Products <span aria-hidden="true">→</span>
            </router-link>
            <router-link class="public-button public-button--orange" :to="{ name: 'public.contact', query: { type: 'quote' }, hash: '#quote-request' }">
              Get a Quote <span aria-hidden="true">↗</span>
            </router-link>
          </div>
          <ul class="home-hero__topics" aria-label="Topics to discuss">
            <li><span aria-hidden="true">◇</span> Product details</li>
            <li><span aria-hidden="true">◷</span> Order requirements</li>
            <li><span aria-hidden="true">◎</span> Fabric options</li>
            <li><span aria-hidden="true">↗</span> Buyer inquiries</li>
          </ul>
        </div>
        <div v-if="websiteImages['home-hero']" class="home-hero__visual">
          <img
            class="home-hero__photo"
            :src="websiteImages['home-hero'].url"
            :alt="websiteImages['home-hero'].alt_text"
          >
        </div>
        <div v-else class="home-hero__visual" role="img" aria-label="Apparel image placeholder">
          <div class="home-hero__visual-shape home-hero__visual-shape--one"></div>
          <div class="home-hero__visual-shape home-hero__visual-shape--two"></div>
          <div class="home-hero__visual-card">
            <span class="home-hero__visual-icon" aria-hidden="true">▧</span>
            <strong>Apparel image placeholder</strong>
            <span>Upload an approved image in ERP Website Images</span>
          </div>
          <span class="home-hero__visual-caption">Clothify · Image placeholder</span>
        </div>
      </div>
    </section>
    <p v-if="websiteImagesError" class="home-media-error public-container" role="alert">{{ websiteImagesError }}</p>

    <section class="home-products">
      <div class="public-container home-products__layout">
        <div class="home-products__intro">
          <p class="home-eyebrow">Our products</p>
          <h2>Explore the apparel catalog</h2>
          <p>Product names, images, and specifications will be added after approval for publication.</p>
          <div class="home-products__categories" aria-label="Product categories">
            <router-link
              v-for="category in categories"
              :key="category.value"
              :to="{ name: 'public.products', query: { category: category.value } }"
            >
              {{ category.label }}
            </router-link>
          </div>
          <router-link class="public-button public-button--outline-blue" :to="{ name: 'public.products' }">
            View All Products <span aria-hidden="true">→</span>
          </router-link>
        </div>

        <div class="home-products__catalog">
          <p v-if="featuredLoading" class="home-products__state" role="status">Loading featured products…</p>
          <p v-else-if="featuredError" class="home-products__state" role="alert">{{ featuredError }}</p>
          <p v-else-if="featuredProducts.length === 0" class="home-products__state">No featured products are available yet.</p>
          <div v-else class="home-products__cards">
            <article v-for="product in featuredProducts" :key="product.slug" class="product-placeholder-card">
              <div v-if="product.images.length" class="product-placeholder-card__image">
                <img :src="product.images[0].url" :alt="product.images[0].alt_text || product.product_name" loading="lazy">
              </div>
              <div v-else class="product-placeholder-card__image" role="img" :aria-label="`${product.product_name} image placeholder`">
                <span>Product image placeholder</span>
              </div>
              <div class="product-placeholder-card__body">
                <h3>{{ product.product_name }}</h3>
                <p>{{ product.category_label }} · {{ product.fabric_label }}</p>
                <router-link :to="{ name: 'public.product-detail', params: { slug: product.slug } }" :aria-label="`View ${product.product_name}`">
                  <span aria-hidden="true">→</span>
                </router-link>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section class="home-why">
      <div class="public-container home-why__layout">
        <div class="home-why__intro">
          <p class="home-eyebrow">Why Clothify</p>
          <h2>Your brief, at the center of the conversation.</h2>
          <p>Approved information about Clothify’s services and differentiators will be added here.</p>
          <router-link class="public-button public-button--yellow" :to="{ name: 'public.about' }">
            About Clothify <span aria-hidden="true">→</span>
          </router-link>
        </div>
        <div class="home-why__items">
          <article v-for="item in buyerTopics" :key="item.number" class="home-why__item">
            <span class="home-why__icon" aria-hidden="true">{{ item.icon }}</span>
            <strong>{{ item.title }}</strong>
            <span class="home-why__placeholder">[Approved details placeholder]</span>
          </article>
        </div>
        <div class="home-why__fabric">
          <img
            v-if="websiteImages['home-fabric']"
            :src="websiteImages['home-fabric'].url"
            :alt="websiteImages['home-fabric'].alt_text"
            loading="lazy"
          >
          <span v-else role="img" aria-label="Fabric and apparel image placeholder">Fabric image placeholder</span>
        </div>
      </div>
    </section>

    <section class="home-factory">
      <div class="public-container home-factory__layout">
        <div class="home-factory__gallery" aria-label="Factory photography placeholders">
          <div class="home-factory__photo home-factory__photo--main">
            <img
              v-if="websiteImages['home-factory-main']"
              :src="websiteImages['home-factory-main'].url"
              :alt="websiteImages['home-factory-main'].alt_text"
              loading="lazy"
            >
            <span v-else role="img" aria-label="Factory image placeholder">Factory image placeholder</span>
          </div>
          <div class="home-factory__photo home-factory__photo--top">
            <img
              v-if="websiteImages['home-factory-production']"
              :src="websiteImages['home-factory-production'].url"
              :alt="websiteImages['home-factory-production'].alt_text"
              loading="lazy"
            >
            <span v-else role="img" aria-label="Production image placeholder">Production image placeholder</span>
          </div>
          <div class="home-factory__photo home-factory__photo--bottom">
            <img
              v-if="websiteImages['home-factory-apparel']"
              :src="websiteImages['home-factory-apparel'].url"
              :alt="websiteImages['home-factory-apparel'].alt_text"
              loading="lazy"
            >
            <span v-else role="img" aria-label="Apparel image placeholder">Apparel image placeholder</span>
          </div>
        </div>
        <div class="home-factory__content">
          <p class="home-eyebrow">Our factory</p>
          <h2>Manufacturing details, from Clothify.</h2>
          <p>Facility information and process descriptions will be added using confirmed company details.</p>
          <ul>
            <li v-for="detail in factoryDetails" :key="detail">
              <span aria-hidden="true">✓</span>
              {{ detail }}
            </li>
          </ul>
          <router-link class="public-button public-button--outline-blue" :to="{ name: 'public.manufacturing-process' }">
            Explore the Process <span aria-hidden="true">→</span>
          </router-link>
        </div>
      </div>
    </section>

    <section class="home-buyer-cta">
      <div class="public-container home-buyer-cta__inner">
        <div>
          <p class="home-eyebrow">For buyers</p>
          <h2>Let’s talk about your order.</h2>
          <p>Contact Clothify with your product requirements and questions.</p>
        </div>
        <div class="home-buyer-cta__actions">
          <router-link class="public-button public-button--yellow" :to="{ name: 'public.contact', query: { type: 'quote' }, hash: '#quote-request' }">
            Get a Quote <span aria-hidden="true">→</span>
          </router-link>
          <router-link class="public-button public-button--outline-light" :to="{ name: 'public.contact' }">
            Contact Us <span aria-hidden="true">↗</span>
          </router-link>
        </div>
        <div class="home-buyer-cta__image">
          <img
            v-if="websiteImages['home-buyer']"
            :src="websiteImages['home-buyer'].url"
            :alt="websiteImages['home-buyer'].alt_text"
            loading="lazy"
          >
          <span v-else role="img" aria-label="Buyer and apparel image placeholder">Buyer image placeholder</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import api from '../../api'

export default {
  name: 'HomeView',
  data() {
    return {
      categories: [],
      featuredProducts: [],
      featuredLoading: true,
      featuredError: '',
      websiteImages: {},
      websiteImagesError: '',
      buyerTopics: [
        { number: 'one', icon: '◇', title: 'Product requirements' },
        { number: 'two', icon: '▧', title: 'Fabric information' },
        { number: 'three', icon: '◎', title: 'Order preferences' },
        { number: 'four', icon: '↗', title: 'Buyer communication' }
      ],
      factoryDetails: [
        'Manufacturing process details placeholder',
        'Facility information placeholder',
        'Quality information placeholder',
        'Workforce details placeholder'
      ]
    }
  },
  created() {
    this.loadCatalog()
    this.loadWebsiteImages()
  },
  methods: {
    async loadWebsiteImages() {
      try {
        const response = await api.get('/public/website-images')
        this.websiteImages = response.data.data.reduce((images, image) => {
          images[image.slot] = image

          return images
        }, {})
      } catch {
        this.websiteImagesError = 'Website images are temporarily unavailable.'
      }
    },
    async loadCatalog() {
      try {
        const [optionsResponse, productsResponse] = await Promise.all([
          api.get('/public/products/options'),
          api.get('/public/products', { params: { featured: 1, per_page: 4 } })
        ])

        this.categories = optionsResponse.data.data.categories
        this.featuredProducts = productsResponse.data.data
      } catch {
        this.featuredError = 'Featured products are temporarily unavailable.'
      } finally {
        this.featuredLoading = false
      }
    }
  }
}
</script>

<style scoped>
.home-eyebrow {
  color: var(--public-orange);
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.15em;
  margin: 0 0 0.75rem;
  text-transform: uppercase;
}

.public-button {
  align-items: center;
  border: 1px solid transparent;
  border-radius: 999px;
  display: inline-flex;
  font-size: 0.76rem;
  font-weight: 750;
  gap: 0.5rem;
  justify-content: center;
  min-height: 39px;
  padding: 0.55rem 1rem;
  text-decoration: none;
  transition: background-color 160ms ease, color 160ms ease, transform 160ms ease;
}

.public-button:hover {
  transform: translateY(-1px);
}

.public-button--yellow {
  background: var(--public-accent);
  color: var(--public-navy) !important;
}

.public-button--yellow:hover {
  background: #ffe16b;
}

.public-button--orange {
  background: #f45b52;
  color: #fff !important;
}

.public-button--orange:hover {
  background: #df473e;
}

.public-button--outline-blue {
  border-color: #2448df;
  color: #1238cf !important;
}

.public-button--outline-blue:hover {
  background: #eef1ff;
}

.public-button--outline-light {
  border-color: rgb(255 255 255 / 65%);
  color: #fff !important;
}

.public-button--outline-light:hover {
  background: rgb(255 255 255 / 12%);
}

.home-hero {
  background: linear-gradient(112deg, #0640d8 0%, #2435ee 48%, #6925ef 100%);
  color: #fff;
  overflow: hidden;
  padding: 7.5rem 0 1.5rem;
  position: relative;
}

.home-hero::before {
  background: linear-gradient(135deg, rgb(255 255 255 / 8%), transparent 55%);
  clip-path: polygon(0 0, 40% 0, 0 88%);
  content: '';
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.home-hero__grid {
  align-items: center;
  display: grid;
  gap: 2rem;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  min-height: 350px;
  position: relative;
}

.home-hero__copy {
  padding: 0.5rem 0 1.25rem;
  position: relative;
  z-index: 1;
}

.home-hero .home-eyebrow,
.home-why .home-eyebrow,
.home-buyer-cta .home-eyebrow {
  color: var(--public-accent);
}

.home-hero h1 {
  font-size: clamp(2.35rem, 5vw, 4.1rem);
  font-weight: 800;
  letter-spacing: -0.055em;
  line-height: 0.99;
  margin: 0;
  max-width: 580px;
}

.home-hero h1 span {
  color: var(--public-accent);
}

.home-hero__description {
  color: #e4e9ff;
  font-size: 0.88rem;
  line-height: 1.6;
  margin: 0.9rem 0 1.15rem;
  max-width: 425px;
}

.home-hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.home-hero__topics {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem 1.2rem;
  list-style: none;
  margin: 1.7rem 0 0;
  padding: 0;
}

.home-hero__topics li {
  align-items: center;
  color: #f3f5ff;
  display: inline-flex;
  font-size: 0.61rem;
  gap: 0.35rem;
}

.home-hero__topics li span {
  color: var(--public-accent);
  font-size: 0.95rem;
}

.home-hero__visual {
  align-items: center;
  align-self: stretch;
  display: flex;
  justify-content: center;
  min-height: 300px;
  overflow: hidden;
  position: relative;
}

.home-hero__photo {
  border-radius: 0.75rem;
  height: 100%;
  min-height: 300px;
  object-fit: cover;
  width: 100%;
}

.home-media-error {
  color: #912018;
  font-size: 0.85rem;
  padding-bottom: 0.75rem;
  padding-top: 0.75rem;
}

.home-hero__visual-shape {
  border-radius: 48% 52% 42% 58%;
  position: absolute;
  transform: rotate(-15deg);
}

.home-hero__visual-shape--one {
  background: linear-gradient(145deg, #ffdb42, #ff9a2c);
  height: 245px;
  right: 12%;
  top: 10%;
  width: 70%;
}

.home-hero__visual-shape--two {
  background: linear-gradient(145deg, rgb(255 255 255 / 14%), rgb(28 36 228 / 20%));
  border: 1px solid rgb(255 255 255 / 20%);
  bottom: -12%;
  height: 210px;
  right: -3%;
  transform: rotate(21deg);
  width: 80%;
}

.home-hero__visual-card {
  align-items: center;
  background: rgb(11 31 130 / 78%);
  border: 1px solid rgb(255 255 255 / 40%);
  border-radius: 1rem;
  box-shadow: 0 22px 50px rgb(7 20 85 / 24%);
  color: #fff;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  max-width: 245px;
  padding: 1.5rem;
  position: relative;
  text-align: center;
  transform: rotate(-4deg);
  z-index: 1;
}

.home-hero__visual-icon {
  align-items: center;
  background: rgb(255 255 255 / 16%);
  border-radius: 50%;
  color: var(--public-accent);
  display: inline-flex;
  font-size: 2rem;
  height: 4.5rem;
  justify-content: center;
  width: 4.5rem;
}

.home-hero__visual-card strong {
  font-size: 0.78rem;
}

.home-hero__visual-card > span:last-child,
.home-hero__visual-caption {
  color: #e1e6ff;
  font-size: 0.62rem;
}

.home-hero__visual-caption {
  bottom: 0.5rem;
  position: absolute;
  right: 0;
}

.home-products {
  background: #f7f9fc;
  padding: 1.4rem 0;
}

.home-products__layout {
  align-items: center;
  display: grid;
  gap: 1.25rem;
  grid-template-columns: minmax(190px, 0.85fr) minmax(0, 2.15fr);
}

.home-products__intro h2,
.home-why__intro h2,
.home-factory__content h2 {
  font-size: clamp(1.35rem, 2.3vw, 1.8rem);
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.08;
  margin: 0;
}

.home-products__intro h2 {
  color: #102b73;
}

.home-products__intro > p:not(.home-eyebrow) {
  color: #4d5e75;
  font-size: 0.72rem;
  line-height: 1.55;
  margin: 0.55rem 0 0.85rem;
}

.home-products__categories {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-bottom: 0.85rem;
}

.home-products__categories a {
  background: #e8edff;
  border-radius: 999px;
  color: #1638b3;
  font-size: 0.58rem;
  font-weight: 700;
  padding: 0.3rem 0.55rem;
  text-decoration: none;
}

.home-products__cards {
  display: grid;
  gap: 0.55rem;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.home-products__catalog {
  min-width: 0;
}

.home-products__state {
  color: #4d5e75;
  font-size: 0.8rem;
  line-height: 1.6;
  margin: 0;
}

.product-placeholder-card {
  background: #fff;
  border: 1px solid #e1e7f0;
  border-radius: 0.55rem;
  min-width: 0;
  overflow: hidden;
}

.product-placeholder-card__image {
  align-items: center;
  background:
    radial-gradient(ellipse at 50% 70%, rgb(167 187 207 / 46%), transparent 45%),
    linear-gradient(140deg, #edf2f7, #dce5ef);
  color: #4c6077;
  display: flex;
  font-size: 0.57rem;
  justify-content: center;
  min-height: 112px;
  padding: 0.4rem;
  text-align: center;
}

.product-placeholder-card__image img {
  height: 112px;
  object-fit: cover;
  width: 100%;
}

.product-placeholder-card__body {
  align-items: center;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 1.65rem;
  padding: 0.55rem;
}

.product-placeholder-card__body h3 {
  color: #142c54;
  font-size: 0.63rem;
  font-weight: 750;
  margin: 0;
}

.product-placeholder-card__body p {
  color: #647386;
  font-size: 0.53rem;
  grid-column: 1;
  margin: 0.18rem 0 0;
}

.product-placeholder-card__body a {
  align-items: center;
  border: 1px solid #d5ddf6;
  border-radius: 50%;
  color: #1638b3;
  display: inline-flex;
  grid-column: 2;
  grid-row: 1 / span 2;
  height: 1.55rem;
  justify-content: center;
  text-decoration: none;
  width: 1.55rem;
}

.home-why {
  background: linear-gradient(105deg, #063fdb 0%, #2634e9 52%, #5924e8 100%);
  color: #fff;
  overflow: hidden;
  padding: 2.2rem 0;
}

.home-why__layout {
  align-items: center;
  display: grid;
  gap: 1.7rem;
  grid-template-columns: minmax(190px, 0.9fr) minmax(330px, 1.6fr) minmax(120px, 0.7fr);
}

.home-why__intro h2 {
  color: #fff;
  font-size: clamp(1.35rem, 2vw, 1.75rem);
}

.home-why__intro > p:not(.home-eyebrow) {
  color: #e1e7ff;
  font-size: 0.68rem;
  line-height: 1.55;
  margin: 0.6rem 0 0.9rem;
}

.home-why__items {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.home-why__item {
  align-items: center;
  border-left: 1px solid rgb(255 255 255 / 23%);
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  min-height: 118px;
  padding: 0.5rem;
  text-align: center;
}

.home-why__icon {
  color: #fff;
  font-size: 1.3rem;
}

.home-why__item strong {
  color: var(--public-accent);
  font-size: 0.66rem;
}

.home-why__placeholder {
  color: #e1e7ff;
  font-size: 0.55rem;
  line-height: 1.45;
}

.home-why__fabric {
  align-items: center;
  align-self: stretch;
  background: linear-gradient(145deg, #214ba9, #182f72);
  border-radius: 2.5rem 0.45rem 0.45rem 0.45rem;
  color: #fff;
  display: flex;
  font-size: 0.6rem;
  justify-content: center;
  min-height: 128px;
  padding: 0.5rem;
  text-align: center;
}

.home-why__fabric img {
  border-radius: inherit;
  height: 100%;
  object-fit: cover;
  width: 100%;
}

.home-factory {
  background: #fff;
  padding: 1.8rem 0;
}

.home-factory__layout {
  align-items: center;
  display: grid;
  gap: 1.5rem;
  grid-template-columns: 1fr 1.05fr;
}

.home-factory__gallery {
  display: grid;
  gap: 0.45rem;
  grid-template-columns: 1.15fr 0.85fr;
  grid-template-rows: 1fr 1fr;
  min-height: 190px;
}

.home-factory__photo {
  align-items: center;
  background: linear-gradient(135deg, #dbe5ed, #a9bac8);
  border-radius: 0.45rem;
  color: #344b61;
  display: flex;
  font-size: 0.57rem;
  justify-content: center;
  padding: 0.35rem;
  text-align: center;
}

.home-factory__photo img {
  border-radius: inherit;
  height: 100%;
  object-fit: cover;
  width: 100%;
}

.home-factory__photo--main {
  grid-row: 1 / span 2;
}

.home-factory__content h2 {
  color: #102b73;
}

.home-factory__content > p:not(.home-eyebrow) {
  color: #596a7e;
  font-size: 0.69rem;
  line-height: 1.55;
  margin: 0.55rem 0;
}

.home-factory__content ul {
  border-left: 1px solid #e0e6ef;
  display: grid;
  gap: 0.45rem;
  list-style: none;
  margin: 0.7rem 0 0.9rem;
  padding: 0 0 0 0.75rem;
}

.home-factory__content li {
  align-items: center;
  color: #53657b;
  display: flex;
  font-size: 0.59rem;
  gap: 0.4rem;
}

.home-factory__content li span {
  color: #2448df;
  font-weight: 800;
}

.home-buyer-cta {
  background: linear-gradient(105deg, #0640d8 0%, #3430e9 55%, #6523ed 100%);
  color: #fff;
  overflow: hidden;
  padding: 1.6rem 0;
}

.home-buyer-cta__inner {
  align-items: center;
  display: grid;
  gap: 1.5rem;
  grid-template-columns: 1fr auto minmax(115px, 0.55fr);
}

.home-buyer-cta h2 {
  color: #fff;
  font-size: clamp(1.3rem, 2.4vw, 1.8rem);
  font-weight: 800;
  letter-spacing: -0.045em;
  margin: 0;
}

.home-buyer-cta__inner > div:first-child > p:last-child {
  color: #e1e7ff;
  font-size: 0.68rem;
  margin: 0.45rem 0 0;
}

.home-buyer-cta__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.home-buyer-cta__image {
  align-items: center;
  align-self: stretch;
  background: rgb(8 28 127 / 38%);
  border: 1px solid rgb(255 255 255 / 28%);
  border-radius: 0.5rem;
  color: #fff;
  display: flex;
  font-size: 0.58rem;
  justify-content: center;
  min-height: 80px;
  padding: 0.5rem;
  text-align: center;
}

.home-buyer-cta__image img {
  border-radius: inherit;
  height: 100%;
  object-fit: cover;
  width: 100%;
}

@media (max-width: 1000px) {
  .home-hero__grid {
    gap: 1rem;
    grid-template-columns: minmax(0, 1fr) minmax(280px, 0.9fr);
  }

  .home-hero__topics {
    gap: 0.7rem;
  }

  .home-products__layout {
    align-items: start;
    grid-template-columns: 1fr;
  }

  .home-products__intro {
    max-width: 560px;
  }

  .home-why__layout {
    grid-template-columns: minmax(180px, 0.8fr) minmax(0, 1.7fr);
  }

  .home-why__fabric {
    display: none;
  }
}

@media (max-width: 700px) {
  .home-hero {
    padding: 6.8rem 0 1rem;
  }

  .home-hero__grid {
    grid-template-columns: 1fr;
  }

  .home-hero__copy {
    padding-bottom: 0;
  }

  .home-hero h1 {
    font-size: clamp(2.5rem, 10.5vw, 3.5rem);
    max-width: 560px;
  }

  .home-hero__description {
    font-size: 0.82rem;
  }

  .home-hero__topics {
    gap: 0.55rem 1rem;
    margin-top: 1rem;
  }

  .home-hero__visual {
    min-height: 195px;
  }

  .home-hero__visual-shape--one {
    height: 160px;
    right: 12%;
    width: 70%;
  }

  .home-hero__visual-card {
    gap: 0.35rem;
    padding: 0.8rem 1rem;
  }

  .home-hero__visual-icon {
    font-size: 1.4rem;
    height: 3rem;
    width: 3rem;
  }

  .home-hero__visual-caption {
    bottom: 0;
  }

  .home-products {
    padding: 1.6rem 0;
  }

  .home-products__cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .product-placeholder-card__image {
    min-height: 125px;
  }

  .home-why {
    padding: 2rem 0;
  }

  .home-why__layout {
    grid-template-columns: 1fr;
  }

  .home-why__items {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .home-why__item:nth-child(odd) {
    border-left: 0;
  }

  .home-why__item {
    border-bottom: 1px solid rgb(255 255 255 / 23%);
  }

  .home-factory__layout {
    grid-template-columns: 1fr;
  }

  .home-buyer-cta__inner {
    grid-template-columns: 1fr;
  }

  .home-buyer-cta__actions {
    align-items: stretch;
    flex-direction: column;
  }

  .home-buyer-cta__image {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .public-button {
    transition: none;
  }
}
</style>
