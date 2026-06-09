<!--
  @fileoverview Payment form component for Easy Payment.

  A ready-to-use SFC that collects customer details and initiates
  a payment through the useEasyPayment composable.

  @example
  ```vue
  <PaymentForm
    slug="pro-plan"
    :amount="4999"
    currency="USD"
    :methods="['card', 'bank_transfer']"
    @success="handleSuccess"
    @error="handleError"
  />
  ```
-->

<script setup lang="ts">
import { ref } from "vue";
import { useEasyPayment } from "../composables/useEasyPayment";
import type { CreatePaymentResponse } from "../types";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface Props {
  /** Product or service slug. */
  slug: string;
  /** Payment amount in the smallest currency unit (e.g., cents). */
  amount: number;
  /** Display currency code (ISO 4217). Defaults to `"USD"`. */
  currency?: string;
  /** Available payment methods. Defaults to `["card"]`. */
  methods?: string[];
  /** Label for the submit button. Defaults to `"Pay Now"`. */
  submitLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
  currency: "USD",
  methods: () => ["card"],
  submitLabel: "Pay Now",
});

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

const emit = defineEmits<{
  /** Fired when payment creation succeeds. */
  success: [result: CreatePaymentResponse];
  /** Fired when payment creation fails. */
  error: [message: string];
}>();

// ---------------------------------------------------------------------------
// Composable
// ---------------------------------------------------------------------------

const { createPayment, loading, error } = useEasyPayment();

// ---------------------------------------------------------------------------
// Form state
// ---------------------------------------------------------------------------

const customerName = ref("");
const customerEmail = ref("");
const customerPhone = ref("");
const selectedMethod = ref(props.methods[0]);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Format an amount in cents as a human-readable currency string. */
function formatAmount(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

/** Human-readable labels for payment methods. */
const methodLabels: Record<string, string> = {
  card: "💳 Credit / Debit Card",
  bank_transfer: "🏦 Bank Transfer",
  mobile_pay: "📱 Mobile Pay",
  crypto: "₿ Cryptocurrency",
};

// ---------------------------------------------------------------------------
// Submit handler
// ---------------------------------------------------------------------------

async function handleSubmit(): Promise<void> {
  const result = await createPayment({
    slug: props.slug,
    amount: props.amount,
    method: selectedMethod.value,
    customerName: customerName.value,
    customerEmail: customerEmail.value,
    customerPhone: customerPhone.value,
  });

  if (result) {
    emit("success", result);
  } else {
    emit("error", error.value ?? "Payment creation failed.");
  }
}
</script>

<template>
  <div class="easypayment-form">
    <!-- Header -->
    <div class="ep-form-header">
      <h2 class="ep-form-title">Easy Payment Checkout</h2>
      <p class="ep-form-amount">{{ formatAmount(amount, currency) }}</p>
      <p class="ep-form-slug">
        {{ slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) }}
      </p>
    </div>

    <!-- Form -->
    <form @submit.prevent="handleSubmit" class="ep-form-body">
      <!-- Payment method selector -->
      <div v-if="methods.length > 1" class="ep-field">
        <label class="ep-label">Payment Method</label>
        <div class="ep-method-grid">
          <button
            v-for="method in methods"
            :key="method"
            type="button"
            :class="['ep-method-btn', { 'ep-method-btn--active': selectedMethod === method }]"
            @click="selectedMethod = method"
          >
            {{ methodLabels[method] ?? method }}
          </button>
        </div>
      </div>

      <!-- Customer Name -->
      <div class="ep-field">
        <label for="ep-name" class="ep-label">Full Name</label>
        <input
          id="ep-name"
          v-model="customerName"
          type="text"
          required
          placeholder="Jane Doe"
          class="ep-input"
        />
      </div>

      <!-- Customer Email -->
      <div class="ep-field">
        <label for="ep-email" class="ep-label">Email Address</label>
        <input
          id="ep-email"
          v-model="customerEmail"
          type="email"
          required
          placeholder="jane@example.com"
          class="ep-input"
        />
      </div>

      <!-- Customer Phone -->
      <div class="ep-field">
        <label for="ep-phone" class="ep-label">Phone Number</label>
        <input
          id="ep-phone"
          v-model="customerPhone"
          type="tel"
          required
          placeholder="+1 234 567 890"
          class="ep-input"
        />
      </div>

      <!-- Error message -->
      <div v-if="error" class="ep-error" role="alert">
        {{ error }}
      </div>

      <!-- Submit button -->
      <button
        type="submit"
        :disabled="loading"
        :class="['ep-submit', { 'ep-submit--loading': loading }]"
      >
        {{ loading ? 'Processing…' : `${submitLabel} — ${formatAmount(amount, currency)}` }}
      </button>
    </form>

    <!-- Footer -->
    <p class="ep-footer">
      Secured by <strong>Easy Payment</strong>
    </p>
  </div>
</template>

<style scoped>
.easypayment-form {
  max-width: 480px;
  margin: 0 auto;
  padding: 24px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background-color: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.ep-form-header {
  margin-bottom: 24px;
  text-align: center;
}

.ep-form-title {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px;
}

.ep-form-amount {
  font-size: 28px;
  font-weight: 700;
  color: #059669;
  margin: 0;
}

.ep-form-slug {
  font-size: 14px;
  color: #6b7280;
  margin: 4px 0 0;
}

.ep-form-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ep-field {
  display: flex;
  flex-direction: column;
}

.ep-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
}

.ep-input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  font-size: 14px;
  box-sizing: border-box;
  outline: none;
  transition: border-color 0.15s ease;
}

.ep-input:focus {
  border-color: #059669;
  box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.1);
}

.ep-method-grid {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.ep-method-btn {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  background-color: #ffffff;
  color: #374151;
  cursor: pointer;
  font-size: 14px;
  font-weight: 400;
  transition: all 0.15s ease;
}

.ep-method-btn--active {
  border: 2px solid #059669;
  background-color: #ecfdf5;
  color: #059669;
  font-weight: 600;
}

.ep-error {
  padding: 10px 12px;
  border-radius: 8px;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  font-size: 14px;
}

.ep-submit {
  width: 100%;
  padding: 12px 16px;
  border-radius: 8px;
  border: none;
  background-color: #059669;
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.ep-submit:hover:not(:disabled) {
  background-color: #047857;
}

.ep-submit--loading {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.ep-footer {
  margin-top: 16px;
  font-size: 12px;
  color: #9ca3af;
  text-align: center;
}
</style>
