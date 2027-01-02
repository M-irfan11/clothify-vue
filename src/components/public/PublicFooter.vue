<template>
  <footer class="site-footer">
    <div class="site-footer__main">
      <div>
        <router-link class="site-footer__brand" :to="{ name: 'public.home' }">FebricFlow</router-link>
        <p>Apparel manufacturing for wholesale, corporate, and export buyers.</p>
      </div>
      <div class="site-footer__links">
        <router-link :to="{ name: 'public.products' }">Products</router-link>
        <router-link :to="{ name: 'public.manufacturing-process' }">Manufacturing Process</router-link>
        <router-link :to="{ name: 'public.about' }">About</router-link>
        <router-link :to="{ name: 'public.contact' }">Contact</router-link>
      </div>
      <div class="site-footer__contact">
        <span class="site-footer__label">Contact details placeholder</span>
        <a href="mailto:email-placeholder@example.invalid">Email placeholder</a>
        <a href="tel:+000000000000">Phone placeholder</a>
      </div>
    </div>
    <div class="site-footer__bottom">
      <span>© {{ currentYear }} FebricFlow</span>
      <span>Replace placeholder contact details before launch.</span>
    </div>
  </footer>
</template>

<script>
export default {
  name: 'PublicFooter',
  data() {
    return {
      currentYear: new Date().getFullYear()
    }
  }
}
</script>
