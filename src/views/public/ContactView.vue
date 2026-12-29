<template>
  <div class="contact-page">
    <section class="contact-hero">
      <div class="public-container">
        <p class="home-eyebrow">Contact Clothify</p>
        <h1>Let’s discuss your requirements.</h1>
        <p>Tell us what you are looking for. Our team will follow up using the contact details you provide.</p>
      </div>
    </section>

    <section class="public-container contact-content">
      <div class="contact-intro">
        <p class="home-eyebrow">Get in touch</p>
        <h2>Tell us about your project.</h2>
        <p>For a quote, share the products and quantities you are considering. For a general question, choose Contact us.</p>
      </div>

      <div class="contact-details">
        <article class="contact-detail">
          <span class="contact-detail__icon" aria-hidden="true">@</span>
          <div>
            <h3>Email</h3>
            <a href="mailto:email-placeholder@example.invalid">Email placeholder</a>
          </div>
        </article>
        <article class="contact-detail">
          <span class="contact-detail__icon" aria-hidden="true">+</span>
          <div>
            <h3>Phone</h3>
            <a href="tel:+000000000000">Phone placeholder</a>
          </div>
        </article>
        <article class="contact-detail">
          <span class="contact-detail__icon" aria-hidden="true">⌖</span>
          <div>
            <h3>Location</h3>
            <p>Location placeholder</p>
          </div>
        </article>
      </div>

      <form id="quote-request" class="contact-form" enctype="multipart/form-data" @submit.prevent="submitInquiry" novalidate>
        <p class="home-eyebrow">Start a conversation</p>
        <h2>Send us your inquiry</h2>

        <div v-if="successReference" class="form-notice form-notice--success" role="status" tabindex="-1">
          Thank you. Your inquiry was received. Reference: <strong>{{ successReference }}</strong>
        </div>
        <div v-if="formError" class="form-notice form-notice--error" role="alert">{{ formError }}</div>
        <p v-if="productsError" class="form-notice form-notice--error" role="alert">{{ productsError }}</p>

        <fieldset class="inquiry-type">
          <legend>What can we help with?</legend>
          <label>
            <input v-model="form.type" type="radio" name="type" value="quote">
            Request a quote
          </label>
          <label>
            <input v-model="form.type" type="radio" name="type" value="contact">
            General contact
          </label>
        </fieldset>

        <div class="contact-fields">
          <div class="contact-field">
            <label for="buyer-name">Your name <span aria-hidden="true">*</span></label>
            <input id="buyer-name" v-model="form.name" autocomplete="name" required maxlength="150" :aria-invalid="Boolean(fieldError('name'))" aria-describedby="buyer-name-error">
            <small v-if="fieldError('name')" id="buyer-name-error" class="field-error">{{ fieldError('name') }}</small>
          </div>
          <div class="contact-field">
            <label for="company-name">{{ form.type === 'quote' ? 'Company name *' : 'Company name' }}</label>
            <input id="company-name" v-model="form.company_name" autocomplete="organization" maxlength="180" :required="form.type === 'quote'" :aria-invalid="Boolean(fieldError('company_name'))" aria-describedby="company-name-error">
            <small v-if="fieldError('company_name')" id="company-name-error" class="field-error">{{ fieldError('company_name') }}</small>
          </div>
          <div class="contact-field">
            <label for="buyer-email">Work email <span aria-hidden="true">*</span></label>
            <input id="buyer-email" v-model="form.email" type="email" autocomplete="email" required maxlength="254" :aria-invalid="Boolean(fieldError('email'))" aria-describedby="buyer-email-error">
            <small v-if="fieldError('email')" id="buyer-email-error" class="field-error">{{ fieldError('email') }}</small>
          </div>
          <div class="contact-field">
            <label for="buyer-phone">Phone</label>
            <input id="buyer-phone" v-model="form.phone" type="tel" autocomplete="tel" maxlength="40" :aria-invalid="Boolean(fieldError('phone'))" aria-describedby="buyer-phone-error">
            <small v-if="fieldError('phone')" id="buyer-phone-error" class="field-error">{{ fieldError('phone') }}</small>
          </div>
          <div class="contact-field">
            <label for="buyer-country">Country</label>
            <input id="buyer-country" v-model="form.country" autocomplete="country-name" maxlength="100" :aria-invalid="Boolean(fieldError('country'))" aria-describedby="buyer-country-error">
            <small v-if="fieldError('country')" id="buyer-country-error" class="field-error">{{ fieldError('country') }}</small>
          </div>
          <div class="contact-field contact-field--wide">
            <label for="buyer-message">How can we help? <span aria-hidden="true">*</span></label>
            <textarea id="buyer-message" v-model="form.message" rows="5" required maxlength="5000" :aria-invalid="Boolean(fieldError('message'))" aria-describedby="buyer-message-error"></textarea>
            <small v-if="fieldError('message')" id="buyer-message-error" class="field-error">{{ fieldError('message') }}</small>
          </div>
        </div>

        <section v-if="form.type === 'quote'" class="quote-products" aria-labelledby="quote-products-heading">
          <div class="quote-products__heading">
            <div>
              <h3 id="quote-products-heading">Products and quantities</h3>
              <p>Product details are optional; add any items you would like us to quote.</p>
            </div>
            <button type="button" class="contact-add-button" :disabled="productsLoading || products.length === 0" @click="addProduct">
              Add product
            </button>
          </div>
          <p v-if="productsLoading" class="form-hint" role="status">Loading published products…</p>
          <p v-else-if="products.length === 0 && !productsError" class="form-hint">No published products are available at the moment.</p>
          <div v-for="(item, index) in form.items" :key="index" class="quote-product-row">
            <div class="contact-field">
              <label :for="`product-${index}`">Product</label>
              <select :id="`product-${index}`" v-model="item.product_slug" :name="`items[${index}][product_slug]`" :aria-invalid="Boolean(fieldError(`items.${index}.product_slug`))">
                <option value="">Select a product</option>
                <option v-for="product in products" :key="product.slug" :value="product.slug">{{ product.product_name }}</option>
              </select>
              <small v-if="fieldError(`items.${index}.product_slug`)" class="field-error">{{ fieldError(`items.${index}.product_slug`) }}</small>
            </div>
            <div class="contact-field">
              <label :for="`quantity-${index}`">Quantity</label>
              <input :id="`quantity-${index}`" v-model="item.quantity" type="number" min="1" max="1000000" inputmode="numeric" :aria-invalid="Boolean(fieldError(`items.${index}.quantity`))">
              <small v-if="fieldError(`items.${index}.quantity`)" class="field-error">{{ fieldError(`items.${index}.quantity`) }}</small>
            </div>
            <button type="button" class="contact-remove-button" :aria-label="`Remove product ${index + 1}`" @click="removeProduct(index)">Remove</button>
          </div>
          <small v-if="fieldError('items')" class="field-error">{{ fieldError('items') }}</small>
        </section>

        <div class="contact-field contact-field--wide contact-attachment">
          <label for="buyer-attachment">Reference file (optional)</label>
          <input id="buyer-attachment" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" @change="setAttachment">
          <small class="form-hint">PDF, JPG, PNG or WebP; maximum 10 MB. Files are stored privately.</small>
          <small v-if="fieldError('attachment')" class="field-error">{{ fieldError('attachment') }}</small>
        </div>

        <button class="contact-submit" type="submit" :disabled="submitting">
          {{ submitting ? 'Sending…' : form.type === 'quote' ? 'Send quote request' : 'Send message' }}
        </button>
      </form>
    </section>
  </div>
</template>

<script>
import api from '../../api'

export default {
  name: 'ContactView',
  data() {
    return {
      form: this.emptyForm(),
      attachment: null,
      products: [],
      productsLoading: false,
      productsError: '',
      submitting: false,
      formError: '',
      fieldErrors: {},
      successReference: '',
      prefilledProductSlug: ''
    }
  },
  watch: {
    '$route.query': {
      deep: true,
      handler() {
        this.applyRoutePrefill()
      }
    }
  },
  created() {
    this.applyRoutePrefill()
    this.loadProducts()
  },
  methods: {
    emptyForm() {
      return {
        type: 'contact',
        name: '',
        company_name: '',
        email: '',
        phone: '',
        country: '',
        message: '',
        items: []
      }
    },
    applyRoutePrefill() {
      this.form.type = this.$route.query.type === 'quote' ? 'quote' : 'contact'
      const productSlug = typeof this.$route.query.product === 'string' ? this.$route.query.product : ''
      if (productSlug) {
        const existingPrefilledItem = this.form.items.find((item) => item.product_slug === this.prefilledProductSlug)
        const selectedProduct = this.products.find((product) => product.slug === productSlug)
        if (existingPrefilledItem) {
          existingPrefilledItem.product_slug = productSlug
          existingPrefilledItem.quantity = selectedProduct ? String(selectedProduct.moq) : '1'
        } else if (!this.form.items.some((item) => item.product_slug === productSlug)) {
          this.form.items.unshift({
            product_slug: productSlug,
            quantity: selectedProduct ? String(selectedProduct.moq) : '1'
          })
        }
        this.prefilledProductSlug = productSlug
        const prefilledItem = this.form.items.find((item) => item.product_slug === productSlug)
        if (selectedProduct && prefilledItem) {
          prefilledItem.quantity = String(selectedProduct.moq)
        }
      } else if (this.prefilledProductSlug) {
        this.form.items = this.form.items.filter((item) => item.product_slug !== this.prefilledProductSlug)
        this.prefilledProductSlug = ''
      }
    },
    async loadProducts() {
      this.productsLoading = true
      this.productsError = ''
      try {
        const response = await api.get('/public/products', { params: { per_page: 100 } })
        this.products = response.data.data
        const prefilledProduct = this.products.find((product) => product.slug === this.prefilledProductSlug)
        const prefilledItem = this.form.items.find((item) => item.product_slug === this.prefilledProductSlug)
        if (prefilledProduct && prefilledItem) {
          prefilledItem.quantity = String(prefilledProduct.moq)
        }
      } catch {
        this.productsError = 'Published products could not be loaded. You can still send a general quote request.'
      } finally {
        this.productsLoading = false
      }
    },
    addProduct() {
      this.form.items.push({ product_slug: '', quantity: '' })
    },
    removeProduct(index) {
      this.form.items.splice(index, 1)
    },
    setAttachment(event) {
      this.attachment = event.target.files[0] || null
      this.fieldErrors = { ...this.fieldErrors, attachment: [] }
      this.formError = ''
    },
    fieldError(key) {
      return this.fieldErrors[key]?.[0] || ''
    },
    async submitInquiry() {
      this.submitting = true
      this.formError = ''
      this.fieldErrors = {}
      this.successReference = ''

      const payload = new FormData()
      Object.entries(this.form).forEach(([key, value]) => {
        if (key !== 'items') {
          payload.append(key, value)
        }
      })
      if (this.form.type === 'quote') {
        this.form.items.forEach((item, index) => {
          if (item.product_slug || item.quantity) {
            payload.append(`items[${index}][product_slug]`, item.product_slug)
            payload.append(`items[${index}][quantity]`, item.quantity)
          }
        })
      }
      if (this.attachment) {
        payload.append('attachment', this.attachment)
      }

      try {
        const response = await api.post('/public/inquiries', payload)
        this.successReference = response.data.data.reference
        this.form = this.emptyForm()
        this.attachment = null
        this.prefilledProductSlug = ''
        const fileInput = this.$el.querySelector('#buyer-attachment')
        if (fileInput) {
          fileInput.value = ''
        }
      } catch (error) {
        const response = error.response
        if (response?.status === 422) {
          this.fieldErrors = response.data.errors || {}
          this.formError = 'Please correct the highlighted fields and submit again.'
        } else if (response?.status === 429) {
          this.formError = 'Too many requests were received. Please wait a minute before trying again.'
        } else {
          this.formError = 'Your inquiry could not be sent right now. Please try again later.'
        }
      } finally {
        this.submitting = false
      }
    }
  }
}
</script>

<style scoped>
.contact-hero {
  background: linear-gradient(115deg, #2d55bd 0%, #482ab2 58%, #6417b2 100%);
  color: #fff;
  padding: 10rem 0 5.5rem;
}

.home-eyebrow {
  color: var(--public-orange);
  font-size: 0.72rem;
  font-weight: 750;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.contact-hero .home-eyebrow {
  color: #e1d8ff;
}

.contact-hero h1 {
  color: #fff;
  font-size: clamp(2.25rem, 5vw, 4rem);
  letter-spacing: -0.05em;
  line-height: 1.08;
  margin: 0;
}

.contact-hero > .public-container > p:last-child {
  color: rgb(255 255 255 / 84%);
  line-height: 1.7;
  margin: 1rem 0 0;
}

.contact-content {
  display: grid;
  gap: 2.5rem 4rem;
  grid-template-columns: 1fr 1fr;
  padding-bottom: 6rem;
  padding-top: 4rem;
}

.contact-intro h2,
.contact-form h2 {
  color: var(--public-ink);
  font-size: clamp(1.6rem, 3vw, 2.3rem);
  letter-spacing: -0.05em;
  margin: 0;
}

.contact-intro > p:last-child {
  color: var(--public-muted);
  line-height: 1.7;
  margin: 0.85rem 0 0;
}

.contact-details {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.contact-detail {
  align-items: flex-start;
  display: flex;
  gap: 1rem;
}

.contact-detail__icon {
  align-items: center;
  background: #f2effa;
  border-radius: 0.45rem;
  color: var(--public-accent);
  display: inline-flex;
  flex: 0 0 2.65rem;
  height: 2.65rem;
  justify-content: center;
}

.contact-detail h3 {
  color: var(--public-ink);
  font-size: 0.9rem;
  margin: 0.15rem 0 0.3rem;
}

.contact-detail a,
.contact-detail p {
  color: var(--public-muted);
  font-size: 0.85rem;
  margin: 0;
}

.contact-form {
  background: #fff;
  border: 1px solid var(--public-line);
  border-radius: 1rem;
  box-shadow: 0 16px 45px rgb(39 25 86 / 8%);
  grid-column: 1 / -1;
  padding: clamp(1.4rem, 3.5vw, 2.5rem);
  scroll-margin-top: 6rem;
}

.contact-form h2 {
  margin-bottom: 1.75rem;
}

.inquiry-type {
  border: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  margin: 0 0 1.5rem;
  padding: 0;
}

.inquiry-type legend,
.contact-field label {
  color: var(--public-ink);
  display: block;
  font-size: 0.88rem;
  font-weight: 700;
  margin-bottom: 0.45rem;
}

.inquiry-type label {
  align-items: center;
  color: var(--public-muted);
  display: inline-flex;
  gap: 0.5rem;
}

.contact-fields {
  display: grid;
  gap: 1.15rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.contact-field--wide {
  grid-column: 1 / -1;
}

.contact-field input,
.contact-field select,
.contact-field textarea {
  background: #fff;
  border: 1px solid #d9d3e6;
  border-radius: 0.5rem;
  color: var(--public-ink);
  font: inherit;
  min-height: 2.85rem;
  padding: 0.65rem 0.8rem;
  width: 100%;
}

.contact-field textarea {
  min-height: 8rem;
  resize: vertical;
}

.contact-field input:focus,
.contact-field select:focus,
.contact-field textarea:focus,
.inquiry-type input:focus-visible,
.contact-form button:focus-visible {
  outline: 3px solid rgb(74 47 186 / 25%);
  outline-offset: 2px;
}

.inquiry-type input {
  accent-color: var(--public-accent);
}

.contact-field [aria-invalid='true'] {
  border-color: #b42318;
}

.field-error {
  color: #b42318;
  display: block;
  font-size: 0.78rem;
  margin-top: 0.35rem;
}

.form-hint {
  color: var(--public-muted);
  display: block;
  font-size: 0.8rem;
  margin: 0.4rem 0 0;
}

.quote-products {
  border-top: 1px solid var(--public-line);
  margin-top: 1.75rem;
  padding-top: 1.5rem;
}

.quote-products__heading {
  align-items: center;
  display: flex;
  gap: 1rem;
  justify-content: space-between;
}

.quote-products__heading h3 {
  color: var(--public-ink);
  font-size: 1rem;
  margin: 0;
}

.quote-products__heading p {
  color: var(--public-muted);
  font-size: 0.83rem;
  margin: 0.35rem 0 0;
}

.quote-product-row {
  align-items: end;
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(0, 2fr) minmax(8rem, 1fr) auto;
  margin-top: 1.1rem;
}

.contact-add-button,
.contact-remove-button {
  background: #fff;
  border: 1px solid var(--public-accent);
  border-radius: 999px;
  color: var(--public-accent);
  cursor: pointer;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  min-height: 2.6rem;
  padding: 0.55rem 0.85rem;
}

.contact-remove-button {
  border-color: #b42318;
  color: #b42318;
}

.contact-add-button:disabled,
.contact-submit:disabled {
  cursor: wait;
  opacity: 0.65;
}

.contact-attachment {
  margin-top: 1.5rem;
}

.contact-attachment input {
  padding: 0.5rem;
}

.form-notice {
  border-radius: 0.4rem;
  margin: 0 0 1rem;
  padding: 0.85rem 1rem;
}

.form-notice--success {
  background: #e8f5ed;
  color: #14532d;
}

.form-notice--error {
  background: #fef0ef;
  color: #912018;
}

.contact-submit {
  background: var(--public-accent);
  border: 0;
  border-radius: 999px;
  color: #fff;
  cursor: pointer;
  font: inherit;
  font-weight: 750;
  margin-top: 1.5rem;
  min-height: 3rem;
  padding: 0.7rem 1.2rem;
}

.contact-submit:hover {
  filter: brightness(0.94);
}

@media (max-width: 700px) {
  .contact-hero {
    padding: 8.5rem 0 4rem;
  }

  .contact-content {
    gap: 2rem;
    grid-template-columns: 1fr;
    padding-bottom: 4rem;
    padding-top: 3rem;
  }

  .contact-form {
    grid-column: auto;
    padding: 1.4rem;
  }

  .contact-fields,
  .quote-product-row {
    grid-template-columns: 1fr;
  }

  .quote-products__heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .contact-remove-button {
    justify-self: start;
  }
}
</style>
