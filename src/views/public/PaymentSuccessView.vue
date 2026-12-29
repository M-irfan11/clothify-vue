<template>
  <section class="payment-view">
    <div class="payment-card payment-success-card">
      <div class="payment-icon">✓</div>
      <span class="payment-eyebrow">SSLCommerz result</span>
      <h1>Payment Successful</h1>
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

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const loading = ref(true)
const error = ref('')
const payment = ref({})

function formatMoney(amount) {
  return Number(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

onMounted(async () => {
  const token = route.query.token
  if (!token) {
    error.value = 'Payment link information is missing.'
    loading.value = false
    return
  }

  try {
    const response = await fetch(`/api/pay/${encodeURIComponent(token)}`, { headers: { Accept: 'application/json' } })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(payload.message || 'Unable to read payment status.')
    payment.value = payload
  } catch (requestError) {
    error.value = requestError.message
  } finally {
    loading.value = false
  }
})
</script>
