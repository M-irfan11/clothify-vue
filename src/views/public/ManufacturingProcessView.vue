<template>
  <section class="public-container process-page">
    <p class="home-eyebrow">Manufacturing process</p>
    <h1>A clear process, built around your brief.</h1>
    <p class="process-page__intro">
      From your first idea to final delivery, every order at RGM T-Shirt Co. Ltd. follows a clear, quality-focused process.
    </p>
    <ol class="process-page__list">
      <li v-for="step in steps" :key="step">
        <span class="process-page__number">{{ step }}</span>
        <div>
          <h2>Requirement & Sampling</h2>
          <p>We study your design, size chart and fabric needs, then prepare a sample for your approval.</p>
        </div>
      </li>
    </ol>
    <router-link class="public-button public-button--accent" :to="{ name: 'public.contact', query: { type: 'quote' }, hash: '#quote-request' }">
      Discuss your requirements
    </router-link>
  </section>
</template>

<script>
export default {
  name: 'ManufacturingProcessView',
  data() {
    return {
      steps: ['01', '02', '03', '04']
    }
  }
}
</script>

<style scoped>
.process-page {
  padding-bottom: 6rem;
  padding-top: 10rem;
}

.home-eyebrow {
  color: var(--public-orange);
  font-size: 0.72rem;
  font-weight: 750;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h1 {
  color: var(--public-ink);
  font-size: clamp(2.2rem, 5vw, 3.8rem);
  letter-spacing: -0.05em;
  line-height: 1.08;
  margin: 0;
  max-width: 800px;
}

.process-page__intro {
  color: var(--public-muted);
  line-height: 1.7;
  margin: 1rem 0 2.5rem;
  max-width: 650px;
}

.process-page__list {
  border-top: 1px solid var(--public-line);
  list-style: none;
  margin: 0 0 2.5rem;
  max-width: 850px;
  padding: 0;
}

.process-page__list li {
  align-items: flex-start;
  border-bottom: 1px solid var(--public-line);
  display: flex;
  gap: 1.5rem;
  padding: 1.6rem 0;
}

.process-page__number {
  color: var(--public-orange);
  font-size: 0.8rem;
  font-weight: 750;
  padding-top: 0.25rem;
}

.process-page__list h2 {
  color: var(--public-ink);
  font-size: 1.05rem;
  margin: 0;
}

.process-page__list p {
  color: var(--public-muted);
  font-size: 0.88rem;
  line-height: 1.6;
  margin: 0.5rem 0 0;
}
</style>
