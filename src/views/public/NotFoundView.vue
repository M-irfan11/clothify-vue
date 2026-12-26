<template>
  <section class="public-container not-found-page">
    <p class="home-eyebrow">404 · Page not found</p>
    <h1>This page isn’t here.</h1>
    <p>Check the address or return to the Clothify home page.</p>
    <router-link class="public-button public-button--accent" :to="{ name: 'public.home' }">
      Back to Home
    </router-link>
  </section>
</template>

<script>
export default {
  name: 'NotFoundView'
}
</script>

<style scoped>
.not-found-page {
  min-height: 55vh;
  padding-bottom: 5rem;
  padding-top: 11rem;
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
  font-size: clamp(2.4rem, 6vw, 4.5rem);
  letter-spacing: -0.055em;
  margin: 0;
}

.not-found-page > p:not(.home-eyebrow) {
  color: var(--public-muted);
  line-height: 1.7;
  margin: 1rem 0 1.5rem;
}
</style>
