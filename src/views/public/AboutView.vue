<template>
  <div class="about-page">
    <section class="about-hero">
      <div class="public-container">
        <p class="home-eyebrow">About Clothify</p>
        <h1>Apparel manufacturing for wholesale, corporate, and export buyers.</h1>
        <p>Company story and approved business details will be added here.</p>
      </div>
    </section>

    <section class="public-container about-content">
      <div>
        <p class="home-eyebrow">Our company</p>
        <h2>Clothify</h2>
      </div>
      <div class="about-content__copy">
        <p>[Add approved company background and introduction.]</p>
        <p>[Add confirmed information about the team, capabilities, and the buyers Clothify serves.]</p>
      </div>
    </section>

    <section class="about-image-placeholder public-container">
      <img v-if="websiteImage" :src="websiteImage.url" :alt="websiteImage.alt_text">
      <span v-else role="img" aria-label="Clothify company image placeholder">Company image placeholder</span>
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
  background: linear-gradient(108deg, #083cbf, #3024d1 58%, #5623dc);
  color: #fff;
  padding: 11rem 0 6rem;
}

.home-eyebrow {
  color: var(--public-orange);
  font-size: 0.72rem;
  font-weight: 750;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.about-hero .home-eyebrow {
  color: var(--public-accent);
}

.about-hero h1 {
  font-size: clamp(2.2rem, 5vw, 4rem);
  letter-spacing: -0.05em;
  line-height: 1.08;
  margin: 0;
  max-width: 850px;
}

.about-hero > .public-container > p:last-child {
  color: #d3dde6;
  line-height: 1.7;
  margin: 1rem 0 0;
}

.about-content {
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
  background: linear-gradient(125deg, #e1e8ec, #aebdc6);
  border-radius: 0.65rem;
  color: #42586a;
  display: flex;
  justify-content: center;
  margin-bottom: 5rem;
  min-height: 280px;
  overflow: hidden;
}

.about-image-placeholder img {
  height: 280px;
  object-fit: cover;
  width: 100%;
}

.about-image-error {
  color: #912018;
  font-size: 0.85rem;
  margin-bottom: 1rem;
}

.about-cta {
  background: var(--public-paper);
  padding: 3.5rem 0;
}

.about-cta__inner {
  align-items: center;
  display: flex;
  gap: 2rem;
  justify-content: space-between;
}

@media (max-width: 700px) {
  .about-hero {
    padding: 9rem 0 4rem;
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
    height: 190px;
  }

  .about-cta__inner {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
