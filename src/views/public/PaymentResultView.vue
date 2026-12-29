<template>
  <section class="payment-view">
    <div class="payment-card">
      <div class="payment-icon" :class="{ failed: resultStatus !== 'success' }">
        {{ resultStatus === 'cancelled' ? '×' : '!' }}
      </div>
      <span class="payment-eyebrow">SSLCommerz result</span>
      <h1>{{ title }}</h1>
      <div v-if="loading" class="payment-state">Checking payment status...</div>
      <div v-else-if="error" class="payment-state payment-error">{{ error }}</div>
      <dl v-else class="payment-details">
        <div><dt>Sales order</dt><dd>{{ payment.order_no }}</dd></div>
        <div><dt>Amount</dt><dd>{{ formatMoney(payment.amount) }} {{ payment.currency }}</dd></div>
        <div><dt>Status</dt><dd>{{ payment.status }}</dd></div>
      </dl>
      <router-link class="payment-link" to="/">Return to Clothify</router-link>
    </div>
  </section>
</template>

<script>
export default {
  name: 'PaymentResultView',
  data() {
    return {
      loading: true,
      error: '',
      payment: {}
    }
  },
  computed: {
    resultStatus() {
      if (this.$route.name === 'public.payment-cancelled') return 'cancelled'
      if (this.$route.name === 'public.payment-risk') return 'risk_hold'
      return 'failed'
    },
    title() {
      if (this.resultStatus === 'cancelled') return 'Payment Cancelled'
      if (this.resultStatus === 'risk_hold') return 'Payment Under Review'
      return 'Payment Failed'
    }
  },
  mounted() {
    this.loadPayment()
  },
  methods: {
    formatMoney(amount) {
      return Number(amount || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    },
    async loadPayment() {
      const token = this.$route.query.token
      if (!token) {
        this.error = 'Payment link information is missing.'
        this.loading = false
        return
      }

      try {
        const response = await fetch(`/api/pay/${encodeURIComponent(token)}`, {
          headers: { Accept: 'application/json' }
        })
        const payload = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(payload.message || 'Unable to read payment status.')
        this.payment = payload
      } catch (requestError) {
        this.error = requestError.message
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
