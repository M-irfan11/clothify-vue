<template>
  <section class="payment-view">
    <div class="payment-card">
      <span class="payment-eyebrow">SSLCommerz secure payment</span>
      <h1>Pay Sales Order</h1>

      <div v-if="loading" class="payment-state">Loading payment details...</div>
      <div v-else-if="error" class="payment-state payment-error" role="alert">{{ error }}</div>
      <div v-else>
        <dl class="payment-details">
          <div>
            <dt>Sales order</dt>
            <dd>{{ payment.order_no }}</dd>
          </div>
          <div>
            <dt>Amount</dt>
            <dd>{{ formatMoney(payment.amount) }} {{ payment.currency }}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd class="text-capitalize">{{ payment.status }}</dd>
          </div>
        </dl>

        <button
          class="payment-button"
          type="button"
          :disabled="initiating || payment.status !== 'initiated'"
          @click="payNow"
        >
          {{ initiating ? 'Opening SSLCommerz...' : 'Pay Now' }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const loading = ref(true)
const initiating = ref(false)
const error = ref('')
const payment = ref({})

async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    ...options
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(payload.message || payload.errors?.payment?.[0] || `Request failed (${response.status})`)
  }
  return payload
}

function formatMoney(amount) {
  return Number(amount || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

async function payNow() {
  initiating.value = true
  error.value = ''
  try {
    const payload = await request(`/api/pay/${encodeURIComponent(route.params.token)}/initiate`, {
      method: 'POST'
    })
    window.location.assign(payload.gateway_url)
  } catch (requestError) {
    error.value = requestError.message
  } finally {
    initiating.value = false
  }
}

onMounted(async () => {
  try {
    payment.value = await request(`/api/pay/${encodeURIComponent(route.params.token)}`)
  } catch (requestError) {
    error.value = requestError.message
  } finally {
    loading.value = false
  }
})
</script>
