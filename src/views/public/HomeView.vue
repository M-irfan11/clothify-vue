<template>
  <div class="home-page">
    <section class="home-hero">
      <div class="public-container home-hero__grid">
        <div class="home-hero__copy">
          <p class="home-eyebrow">Wholesale · Corporate · Export</p>
          <h1>Apparel made for <span>your next big idea.</span></h1>
          <p class="home-hero__description">
            Share your requirements with FebricFlow and start a conversation about your next order.
          </p>
          <div class="home-hero__actions">
            <router-link class="public-button public-button--primary" :to="{ name: 'public.products' }">
              Explore Products <span aria-hidden="true">→</span>
            </router-link>
            <router-link class="public-button public-button--light" :to="{ name: 'public.contact', query: { type: 'quote' }, hash: '#quote-request' }">
              Get a Quote <span aria-hidden="true">↗</span>
            </router-link>
          </div>
          <ul class="home-hero__topics" aria-label="Topics to discuss">
            <li v-for="item in buyerTopics" :key="item.number">
              <span aria-hidden="true">{{ item.icon }}</span>
              {{ item.title }}
            </li>
          </ul>
        </div>
        <div v-if="websiteImages['home-hero']" class="home-hero__visual">
          <img
            class="home-hero__photo"
            :src="websiteImages['home-hero'].url"
            :alt="websiteImages['home-hero'].alt_text"
          >
        </div>
        <div v-else class="home-hero__visual home-hero__visual--placeholder" role="img" aria-label="Apparel image placeholder">
          <span class="home-hero__visual-orbit" aria-hidden="true"></span>
          <div class="home-hero__visual-card">
            <span class="home-hero__visual-icon" aria-hidden="true">C</span>
            <strong>FebricFlow</strong>
            <span>Apparel for your next order</span>
          </div>
        </div>
      </div>
      <span class="home-hero__wave" aria-hidden="true"></span>
    </section>
    <p v-if="websiteImagesError" class="home-media-error public-container" role="alert">{{ websiteImagesError }}</p>

    <section class="home-about">
      <div class="public-container home-about__layout">
        <div class="home-about__visual">
          <img
            v-if="websiteImages['home-fabric']"
            :src="websiteImages['home-fabric'].url"
            :alt="websiteImages['home-fabric'].alt_text"
            loading="lazy"
          >
          <span v-else role="img" aria-label="Fabric and apparel image placeholder">FebricFlow apparel</span>
        </div>
        <div class="home-about__copy">
          <p class="home-eyebrow">About FebricFlow</p>
          <h2>Apparel manufacturing, built around your brief.</h2>
          <p>
            Tell us what you need for your wholesale, corporate, or export order. FebricFlow can help you explore
            product options and start a conversation about the details.
          </p>
          <router-link class="public-button public-button--primary" :to="{ name: 'public.about' }">
            About Us <span aria-hidden="true">→</span>
          </router-link>
        </div>
      </div>
    </section>

    <section class="home-why">
      <div class="public-container">
        <div class="home-section-heading home-section-heading--light">
          <p class="home-eyebrow">How we work with buyers</p>
          <h2>Start with what matters to your order.</h2>
          <p>Share the details you have, and we can discuss the next steps together.</p>
        </div>
        <div class="home-why__items">
          <article v-for="item in buyerTopics" :key="item.number" class="home-why__item">
            <span class="home-why__icon" aria-hidden="true">{{ item.icon }}</span>
            <strong>{{ item.title }}</strong>
          </article>
        </div>
      </div>
    </section>

    <section class="home-products">
      <div class="public-container">
        <div class="home-section-heading">
          <p class="home-eyebrow">Our products</p>
          <h2>Explore the apparel catalog.</h2>
          <p>Browse published products and find options for your next order.</p>
        </div>
        <div class="home-products__categories" aria-label="Product categories">
          <router-link
            v-for="category in categories"
            :key="category.value"
            :to="{ name: 'public.products', query: { category: category.value } }"
          >
            {{ category.label }}
          </router-link>
        </div>
        <div class="home-products__catalog">
          <p v-if="featuredLoading" class="home-products__state" role="status">Loading featured products…</p>
          <p v-else-if="featuredError" class="home-products__state" role="alert">{{ featuredError }}</p>
          <p v-else-if="featuredProducts.length === 0" class="home-products__state">No featured products are available yet.</p>
          <div v-else class="home-products__cards">
            <article v-for="product in featuredProducts" :key="product.slug" class="product-card">
              <div v-if="product.images.length" class="product-card__image">
                <img :src="product.images[0].url" :alt="product.images[0].alt_text || product.product_name" loading="lazy">
              </div>
              <div v-else class="product-card__image product-card__image--placeholder" role="img" :aria-label="`${product.product_name} image placeholder`">
                <span>Product image</span>
              </div>
              <div class="product-card__body">
                <div>
                  <h3>{{ product.product_name }}</h3>
                  <p>{{ product.category_label }} · {{ product.fabric_label }}</p>
                </div>
                <router-link :to="{ name: 'public.product-detail', params: { slug: product.slug } }" :aria-label="`View ${product.product_name}`">
                  <span aria-hidden="true">→</span>
                </router-link>
              </div>
            </article>
          </div>
        </div>
        <router-link class="public-button public-button--primary home-products__all" :to="{ name: 'public.products' }">
          View All Products <span aria-hidden="true">→</span>
        </router-link>
      </div>
    </section>

    <section class="home-factory">
      <div class="public-container home-factory__layout">
        <div class="home-factory__gallery" aria-label="Manufacturing image placeholders">
          <div class="home-factory__photo home-factory__photo--main">
            <img
              v-if="websiteImages['home-factory-main']"
              :src="websiteImages['home-factory-main'].url"
              :alt="websiteImages['home-factory-main'].alt_text"
              loading="lazy"
            >
            <span v-else role="img" aria-label="Factory image placeholder">Factory image</span>
          </div>
          <div class="home-factory__photo home-factory__photo--top">
            <img
              v-if="websiteImages['home-factory-production']"
              :src="websiteImages['home-factory-production'].url"
              :alt="websiteImages['home-factory-production'].alt_text"
              loading="lazy"
            >
            <span v-else role="img" aria-label="Production image placeholder">Production image</span>
          </div>
          <div class="home-factory__photo home-factory__photo--bottom">
            <img
              v-if="websiteImages['home-factory-apparel']"
              :src="websiteImages['home-factory-apparel'].url"
              :alt="websiteImages['home-factory-apparel'].alt_text"
              loading="lazy"
            >
            <span v-else role="img" aria-label="Apparel image placeholder">Apparel image</span>
          </div>
        </div>
        <div class="home-factory__content">
          <p class="home-eyebrow">Manufacturing process</p>
          <h2>Get to know the process behind your order.</h2>
          <p>Explore the manufacturing process and get in touch with questions about your requirements.</p>
          <ul>
            <li v-for="detail in factoryDetails" :key="detail">
              <span aria-hidden="true">✓</span>
              {{ detail }}
            </li>
          </ul>
          <router-link class="public-button public-button--primary" :to="{ name: 'public.manufacturing-process' }">
            Explore the Process <span aria-hidden="true">→</span>
          </router-link>
        </div>
      </div>
    </section>

    <section class="home-buyer-cta">
      <div class="public-container home-buyer-cta__inner">
        <div class="home-buyer-cta__copy">
          <p class="home-eyebrow">For buyers</p>
          <h2>Let’s talk about your next order.</h2>
          <p>Contact Clothify with your product requirements and questions.</p>
          <div class="home-buyer-cta__actions">
            <router-link class="public-button public-button--light" :to="{ name: 'public.contact', query: { type: 'quote' }, hash: '#quote-request' }">
              Get a Quote <span aria-hidden="true">→</span>
            </router-link>
            <router-link class="public-button public-button--outline-light" :to="{ name: 'public.contact' }">
              Contact Us <span aria-hidden="true">↗</span>
            </router-link>
          </div>
        </div>
        <div class="home-buyer-cta__image">
          <img
            v-if="websiteImages['home-buyer']"
            :src="websiteImages['home-buyer'].url"
            :alt="websiteImages['home-buyer'].alt_text"
            loading="lazy"
          >
          <span v-else role="img" aria-label="Buyer and apparel image placeholder">Buyer image</span>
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
        'Manufacturing process',
        'Facility information',
        'Quality information',
        'Workforce details'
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
.home-page {
  color: #242424;
}

.home-eyebrow {
  color: #5420b4;
  font-size: 0.72rem;
  font-weight: 750;
  letter-spacing: 0.15em;
  margin: 0 0 0.9rem;
  text-transform: uppercase;
}

.public-button {
  align-items: center;
  border: 1px solid transparent;
  border-radius: 999px;
  display: inline-flex;
  font-size: 0.8rem;
  font-weight: 700;
  gap: 0.55rem;
  justify-content: center;
  min-height: 42px;
  padding: 0.65rem 1.15rem;
  text-decoration: none;
  transition: background-color 160ms ease, color 160ms ease, transform 160ms ease;
}

.public-button:hover {
  transform: translateY(-2px);
}

.public-button--primary {
  background: #4a2fba;
  color: #fff !important;
}

.public-button--primary:hover {
  background: #351e9c;
}

.public-button--light {
  background: #fff;
  color: #30248e !important;
}

.public-button--light:hover {
  background: #ece9ff;
}

.public-button--outline-light {
  border-color: rgb(255 255 255 / 70%);
  color: #fff !important;
}

.public-button--outline-light:hover {
  background: rgb(255 255 255 / 12%);
}

.home-hero {
  background: linear-gradient(115deg, #2d55bd 0%, #482ab2 58%, #6417b2 100%);
  color: #fff;
  min-height: 620px;
  overflow: hidden;
  padding: 8.5rem 0 7rem;
  position: relative;
}

.home-hero__grid {
  align-items: center;
  display: grid;
  gap: 3rem;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  min-height: 410px;
  position: relative;
  z-index: 1;
}

.home-hero__copy {
  padding: 1rem 0 2rem;
}

.home-hero .home-eyebrow,
.home-why .home-eyebrow,
.home-buyer-cta .home-eyebrow {
  color: #d7ceff;
}

.home-hero h1 {
  color: #fff;
  font-size: clamp(2.8rem, 5.2vw, 4.8rem);
  font-weight: 750;
  letter-spacing: -0.055em;
  line-height: 0.98;
  margin: 0;
  max-width: 580px;
}

.home-hero h1 span {
  color: #d8ccff;
}

.home-hero__description {
  color: rgb(255 255 255 / 86%);
  font-size: 0.95rem;
  line-height: 1.75;
  margin: 1.2rem 0 1.4rem;
  max-width: 430px;
}

.home-hero__actions,
.home-buyer-cta__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

.home-hero__topics {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.2rem;
  list-style: none;
  margin: 2rem 0 0;
  padding: 0;
}

.home-hero__topics li {
  align-items: center;
  color: rgb(255 255 255 / 88%);
  display: inline-flex;
  font-size: 0.68rem;
  gap: 0.4rem;
}

.home-hero__topics li span {
  color: #d8ccff;
  font-size: 1rem;
}

.home-hero__visual {
  align-items: center;
  display: flex;
  justify-content: center;
  min-height: 360px;
  position: relative;
}

.home-hero__photo {
  border-radius: 1rem;
  max-height: 410px;
  object-fit: cover;
  position: relative;
  width: min(100%, 520px);
  z-index: 1;
}

.home-hero__visual--placeholder::before {
  background: rgb(255 255 255 / 10%);
  border: 1px solid rgb(255 255 255 / 25%);
  border-radius: 42% 58% 64% 36% / 44% 42% 58% 56%;
  content: '';
  height: 330px;
  position: absolute;
  transform: rotate(-12deg);
  width: 390px;
}

.home-hero__visual-orbit {
  border: 1px solid rgb(255 255 255 / 35%);
  border-radius: 50%;
  height: 360px;
  position: absolute;
  transform: rotate(25deg) scaleX(1.2);
  width: 340px;
}

.home-hero__visual-card {
  align-items: center;
  background: #fff;
  border-radius: 1rem;
  box-shadow: 0 24px 70px rgb(20 9 73 / 30%);
  color: #26213d;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 210px;
  padding: 2rem 2.5rem;
  position: relative;
  text-align: center;
  z-index: 1;
}

.home-hero__visual-icon {
  align-items: center;
  background: #4a2fba;
  border-radius: 50%;
  color: #fff;
  display: inline-flex;
  font-size: 1.6rem;
  height: 4rem;
  justify-content: center;
  margin-bottom: 0.3rem;
  width: 4rem;
}

.home-hero__visual-card strong {
  font-size: 1.1rem;
}

.home-hero__visual-card > span:last-child {
  color: #716b84;
  font-size: 0.75rem;
}

.home-hero__wave {
  background: #fff;
  border-radius: 50% 50% 0 0 / 45% 45% 0 0;
  bottom: -132px;
  height: 190px;
  left: -5%;
  position: absolute;
  transform: rotate(-2deg);
  width: 112%;
}

.home-media-error {
  color: #912018;
  font-size: 0.85rem;
  padding-bottom: 0.75rem;
  padding-top: 0.75rem;
}

.home-about {
  background: #fff;
  padding: 4.2rem 0 6rem;
}

.home-about__layout {
  align-items: center;
  display: grid;
  gap: clamp(2.5rem, 7vw, 6rem);
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr);
}

.home-about__visual {
  align-items: center;
  background: #f3f1f8;
  border-radius: 50% 0.8rem 0.8rem 0.8rem;
  color: #625a73;
  display: flex;
  justify-content: center;
  min-height: 340px;
  overflow: hidden;
  padding: 1rem;
  position: relative;
}

.home-about__visual::before {
  background: rgb(80 39 176 / 8%);
  border-radius: 50%;
  content: '';
  height: 260px;
  left: -70px;
  position: absolute;
  top: 30px;
  width: 260px;
}

.home-about__visual img {
  border-radius: inherit;
  height: 100%;
  max-height: 340px;
  object-fit: cover;
  position: relative;
  width: 100%;
}

.home-about__copy h2,
.home-factory__content h2 {
  color: #27242e;
  font-size: clamp(2rem, 3.5vw, 3rem);
  font-weight: 700;
  letter-spacing: -0.05em;
  line-height: 1.08;
  margin: 0;
}

.home-about__copy > p:not(.home-eyebrow),
.home-factory__content > p:not(.home-eyebrow) {
  color: #66616d;
  font-size: 0.92rem;
  line-height: 1.8;
  margin: 1rem 0 1.4rem;
}

.home-section-heading {
  margin: 0 auto 2.4rem;
  max-width: 650px;
  text-align: center;
}

.home-section-heading h2 {
  color: #27242e;
  font-size: clamp(1.9rem, 3.3vw, 2.7rem);
  font-weight: 700;
  letter-spacing: -0.045em;
  line-height: 1.1;
  margin: 0;
}

.home-section-heading > p:last-child {
  color: #716d78;
  font-size: 0.88rem;
  line-height: 1.7;
  margin: 0.8rem 0 0;
}

.home-section-heading--light h2 {
  color: #fff;
}

.home-section-heading--light > p:last-child {
  color: rgb(255 255 255 / 78%);
}

.home-why {
  background: linear-gradient(110deg, #2d55bd 0%, #482ab2 58%, #6417b2 100%);
  color: #fff;
  padding: 5rem 0;
}

.home-why .home-eyebrow {
  margin-bottom: 0.55rem;
}

.home-why__items {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.home-why__item {
  align-items: center;
  color: #fff;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  min-height: 145px;
  padding: 1rem;
  text-align: center;
}

.home-why__icon {
  align-items: center;
  border: 1px solid rgb(255 255 255 / 50%);
  border-radius: 0.8rem;
  display: inline-flex;
  font-size: 1.6rem;
  height: 3.4rem;
  justify-content: center;
  width: 3.4rem;
}

.home-why__item strong {
  font-size: 0.88rem;
  font-weight: 650;
}

.home-products {
  background: #fff;
  padding: 5rem 0;
}

.home-products__categories {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  justify-content: center;
  margin: -0.8rem 0 1.8rem;
}

.home-products__categories a {
  background: #f2effa;
  border-radius: 999px;
  color: #4a2fba;
  font-size: 0.72rem;
  font-weight: 650;
  padding: 0.45rem 0.8rem;
  text-decoration: none;
}

.home-products__categories a:hover {
  background: #e7e0f7;
}

.home-products__catalog {
  min-width: 0;
}

.home-products__state {
  color: #716d78;
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 0;
  padding: 2rem 0;
  text-align: center;
}

.home-products__cards {
  display: grid;
  gap: 1.15rem;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.product-card {
  background: #fff;
  border: 1px solid #eeebf2;
  border-radius: 0.8rem;
  min-width: 0;
  overflow: hidden;
  transition: box-shadow 180ms ease, transform 180ms ease;
}

.product-card:hover {
  box-shadow: 0 14px 35px rgb(39 25 86 / 12%);
  transform: translateY(-3px);
}

.product-card__image {
  align-items: center;
  background: #f3f1f8;
  color: #625a73;
  display: flex;
  justify-content: center;
  min-height: 220px;
  overflow: hidden;
  text-align: center;
}

.product-card__image img {
  height: 220px;
  object-fit: cover;
  width: 100%;
}

.product-card__image--placeholder {
  background:
    radial-gradient(ellipse at 50% 75%, rgb(91 64 174 / 13%), transparent 50%),
    #f3f1f8;
  font-size: 0.75rem;
}

.product-card__body {
  align-items: center;
  display: flex;
  gap: 0.75rem;
  justify-content: space-between;
  padding: 1rem;
}

.product-card__body h3 {
  color: #27242e;
  font-size: 0.9rem;
  font-weight: 700;
  margin: 0;
}

.product-card__body p {
  color: #716d78;
  font-size: 0.7rem;
  margin: 0.35rem 0 0;
}

.product-card__body a {
  align-items: center;
  background: #f2effa;
  border-radius: 50%;
  color: #4a2fba;
  display: inline-flex;
  flex: 0 0 auto;
  height: 2.25rem;
  justify-content: center;
  text-decoration: none;
  width: 2.25rem;
}

.home-products__all {
  display: flex;
  margin: 2rem auto 0;
  width: fit-content;
}

.home-factory {
  background: #f7f6f9;
  padding: 5rem 0;
}

.home-factory__layout {
  align-items: center;
  display: grid;
  gap: clamp(2.5rem, 7vw, 6rem);
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr);
}

.home-factory__gallery {
  display: grid;
  gap: 0.75rem;
  grid-template-columns: 1.2fr 0.8fr;
  grid-template-rows: 1fr 1fr;
  min-height: 360px;
}

.home-factory__photo {
  align-items: center;
  background: #e8e4ef;
  border-radius: 0.75rem;
  color: #625a73;
  display: flex;
  font-size: 0.75rem;
  justify-content: center;
  overflow: hidden;
  text-align: center;
}

.home-factory__photo img {
  height: 100%;
  object-fit: cover;
  width: 100%;
}

.home-factory__photo--main {
  grid-row: 1 / span 2;
}

.home-factory__content ul {
  display: grid;
  gap: 0.7rem;
  list-style: none;
  margin: 1.2rem 0 1.5rem;
  padding: 0;
}

.home-factory__content li {
  align-items: center;
  color: #625e68;
  display: flex;
  font-size: 0.8rem;
  gap: 0.55rem;
}

.home-factory__content li span {
  color: #4a2fba;
  font-weight: 800;
}

.home-buyer-cta {
  background: linear-gradient(110deg, #2d55bd 0%, #482ab2 58%, #6417b2 100%);
  color: #fff;
  overflow: hidden;
  padding: 4rem 0;
}

.home-buyer-cta__inner {
  align-items: center;
  display: grid;
  gap: 3rem;
  grid-template-columns: minmax(0, 1fr) minmax(250px, 0.75fr);
}

.home-buyer-cta h2 {
  color: #fff;
  font-size: clamp(2rem, 3.4vw, 2.9rem);
  font-weight: 700;
  letter-spacing: -0.05em;
  line-height: 1.08;
  margin: 0;
  max-width: 600px;
}

.home-buyer-cta__copy > p:last-of-type {
  color: rgb(255 255 255 / 80%);
  font-size: 0.9rem;
  margin: 0.8rem 0 1.2rem;
}

.home-buyer-cta__image {
  align-items: center;
  background: rgb(255 255 255 / 10%);
  border: 1px solid rgb(255 255 255 / 24%);
  border-radius: 1rem;
  color: #fff;
  display: flex;
  justify-content: center;
  min-height: 220px;
  overflow: hidden;
  text-align: center;
}

.home-buyer-cta__image img {
  height: 100%;
  max-height: 280px;
  object-fit: cover;
  width: 100%;
}

@media (max-width: 900px) {
  .home-hero {
    min-height: 0;
    padding: 8rem 0 6rem;
  }

  .home-hero__grid {
    gap: 1.5rem;
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.85fr);
    min-height: 360px;
  }

  .home-hero h1 {
    font-size: clamp(2.5rem, 6vw, 4rem);
  }

  .home-hero__visual {
    min-height: 290px;
  }

  .home-hero__visual--placeholder::before {
    height: 270px;
    width: 300px;
  }

  .home-hero__visual-orbit {
    height: 290px;
    width: 280px;
  }

  .home-why__items {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .home-products__cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 650px) {
  .home-hero {
    padding: 7.5rem 0 5.5rem;
  }

  .home-hero__grid,
  .home-about__layout,
  .home-factory__layout,
  .home-buyer-cta__inner {
    grid-template-columns: 1fr;
  }

  .home-hero__grid {
    gap: 0.5rem;
  }

  .home-hero__copy {
    padding: 0;
  }

  .home-hero h1 {
    font-size: clamp(2.7rem, 12vw, 4rem);
  }

  .home-hero__topics {
    gap: 0.6rem 1rem;
    margin-top: 1.3rem;
  }

  .home-hero__visual {
    min-height: 260px;
  }

  .home-hero__photo {
    max-height: 300px;
  }

  .home-hero__wave {
    bottom: -155px;
    height: 190px;
  }

  .home-about,
  .home-products,
  .home-factory {
    padding: 3.5rem 0;
  }

  .home-about__layout,
  .home-factory__layout {
    gap: 2rem;
  }

  .home-about__visual {
    min-height: 240px;
  }

  .home-about__visual img {
    max-height: 260px;
  }

  .home-why {
    padding: 3.5rem 0;
  }

  .home-section-heading {
    margin-bottom: 1.8rem;
  }

  .home-factory__gallery {
    min-height: 280px;
  }

  .home-buyer-cta {
    padding: 3rem 0;
  }

  .home-buyer-cta__inner {
    gap: 1.75rem;
  }
}

@media (max-width: 420px) {
  .home-products__cards {
    grid-template-columns: 1fr;
  }

  .product-card__image,
  .product-card__image img {
    min-height: 200px;
    height: 200px;
  }

  .home-hero__actions,
  .home-buyer-cta__actions {
    align-items: stretch;
    flex-direction: column;
  }
}

@media (prefers-reduced-motion: reduce) {
  .public-button,
  .product-card {
    transition: none;
  }
}
</style>
