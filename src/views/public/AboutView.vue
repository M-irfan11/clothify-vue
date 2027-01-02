<template>
  <div class="about-page">
    <section class="about-hero">
      <div class="public-container">
        <p class="home-eyebrow">FebricFlow Co. Ltd.</p>
        <h1>Apparel manufacturing for wholesale, corporate, and export buyers.</h1>
        <p>FebricFlow Co. Ltd., we know that buyers need more than a T-shirt supplier. You need a partner who understands your design, respects your deadline and protects your brand. Based in Bangladesh, we manufacture T-shirts for wholesale, corporate and export buyers, with close attention to fabric, fit, stitching and finishing.</p>
      </div>
    </section>

    <section class="public-container about-content">
      <div>
        <p class="home-eyebrow">Our company</p>
        <h2>FebricFlow Ltd</h2>
      </div>
      <div class="about-content__copy">
        <p>At RGM T-Shirt Co. Ltd., we know that buyers need more than a T-shirt supplier. You need a partner who understands your design, respects your deadline and protects your brand. Based in Bangladesh, we manufacture T-shirts for wholesale, corporate and export buyers, with close attention to fabric, fit, stitching and finishing.</p>
        <p>Our team works with you at every stage: sampling, fabric selection, production, quality checking and packing. Whether you are a wholesaler restocking popular styles, a company ordering branded apparel or an importer developing a new collection, we aim to deliver consistent quality, clear communication and dependable service.</p>
      </div>
    </section>

    <section class="about-image-placeholder public-container">
      <img v-if="websiteImage" :src="websiteImage.url" :alt="websiteImage.alt_text">
      <span v-else role="img" aria-label="FebricFlow company image placeholder">Company image placeholder</span>
    </section>
    <p v-if="imageError" class="public-container about-image-error" role="alert">{{ imageError }}</p>

    <section class="about-cta">
      <div class="public-container about-cta__inner">
        <div>
          <p class="home-eyebrow">Start a conversation</p>
          <h2>Tell us what you are looking to make.</h2>
        </div>
        <router-link class="public-button public-button--accent" :to="{ name: 'public.contact', query: { type: 'quote' }, hash: '#quote-request' }">
          Get a Quote
        </router-link>
      </div>
    </section>
  </div>
</template>

<script>
import api from '../../api'

export default {
  name: 'AboutView',
  data() {
    return {
      websiteImage: null,
      imageError: ''
    }
  },
  created() {
    this.loadWebsiteImage()
  },
  methods: {
    async loadWebsiteImage() {
      try {
        const response = await api.get('/public/website-images')
        this.websiteImage = response.data.data.find((image) => image.slot === 'about-company') || null
      } catch {
        this.imageError = 'The company image is temporarily unavailable.'
      }
    }
  }
}
</script>

<style scoped>
.about-hero {
  background: linear-gradient(115deg, #2d55bd 0%, #482ab2 58%, #6417b2 100%);
  color: #fff;
  padding: 10rem 0 5.5rem;
  position: relative;
}

.home-eyebrow {
  color: var(--public-orange);
  font-size: 0.72rem;
  font-weight: 750;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.about-hero .home-eyebrow {
  color: #e1d8ff;
}

.about-hero h1 {
  color: #fff;
  font-size: clamp(2.2rem, 5vw, 4rem);
  letter-spacing: -0.05em;
  line-height: 1.08;
  margin: 0;
  max-width: 850px;
}

.about-hero > .public-container > p:last-child {
  color: rgb(255 255 255 / 84%);
  line-height: 1.7;
  margin: 1rem 0 0;
}

.about-content {
  align-items: center;
  display: grid;
  gap: 4rem;
  grid-template-columns: 0.75fr 1.25fr;
  padding-bottom: 4rem;
  padding-top: 5rem;
}

.about-content h2,
.about-cta h2 {
  color: var(--public-ink);
  font-size: clamp(1.8rem, 3.5vw, 2.6rem);
  letter-spacing: -0.05em;
  margin: 0;
}

.about-content__copy p {
  color: var(--public-muted);
  line-height: 1.8;
  margin: 0 0 1rem;
}

.about-image-placeholder {
  align-items: center;
  background:
    radial-gradient(ellipse at 50% 70%, rgb(91 64 174 / 13%), transparent 50%),
    #f3f1f8;
  border-radius: 50% 0.8rem 0.8rem 0.8rem;
  color: #625a73;
  display: flex;
  justify-content: center;
  margin-bottom: 5rem;
  min-height: 280px;
  overflow: hidden;
  padding: 0.75rem;
}

.about-image-placeholder img {
  border-radius: inherit;
  height: 100%;
  max-height: 380px;
  object-fit: cover;
  width: 100%;
}

.about-image-error {
  color: #912018;
  font-size: 0.85rem;
  margin-bottom: 1rem;
}

.about-cta {
  background: linear-gradient(110deg, #2d55bd 0%, #482ab2 58%, #6417b2 100%);
  padding: 3.5rem 0;
}

.about-cta .home-eyebrow {
  color: #e1d8ff;
}

.about-cta__inner {
  align-items: center;
  display: flex;
  gap: 2rem;
  justify-content: space-between;
}

.about-cta h2 {
  color: #fff;
}

.about-cta .public-button--accent {
  background: #fff;
  color: #30248e !important;
}

.about-cta .public-button--accent:hover {
  background: #ece9ff;
}

@media (max-width: 700px) {
  .about-hero {
    padding: 8.5rem 0 4rem;
  }

  .about-content {
    gap: 1.5rem;
    grid-template-columns: 1fr;
    padding-bottom: 3rem;
    padding-top: 3.5rem;
  }

  .about-image-placeholder {
    margin-bottom: 3rem;
    min-height: 190px;
  }

  .about-image-placeholder img {
    max-height: 250px;
  }

  .about-cta__inner {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
