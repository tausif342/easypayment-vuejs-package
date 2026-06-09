# @easypayment/vuejs

Official Vue.js integration package for the **Easy Payment Gateway**. Provides a Vue 3 plugin, composables, and pre-built components — all with full TypeScript support.

---

## Installation

```bash
npm install @easypayment/vuejs
# or
yarn add @easypayment/vuejs
# or
pnpm add @easypayment/vuejs
```

### Peer Dependencies

This package requires Vue 3.3+:

```bash
npm install vue
```

---

## Quick Start

### 1. Install the Plugin

Register the plugin in your app's entry file:

```ts
// main.ts
import { createApp } from "vue";
import { EasyPaymentPlugin } from "@easypayment/vuejs";
import App from "./App.vue";

const app = createApp(App);

app.use(EasyPaymentPlugin, {
  apiKey: "ep_live_your_api_key_here",
  // Optional configuration
  baseUrl: "https://api.easypayment.io",
  createEndpoint: "/api/easypayment/create",
  verifyEndpoint: "/api/easypayment/verify",
  timeout: 30000,
});

app.mount("#app");
```

### 2. Use the Payment Form Component

```vue
<template>
  <PaymentForm
    slug="pro-plan"
    :amount="4999"
    currency="USD"
    :methods="['card', 'bank_transfer', 'mobile_pay']"
    @success="handleSuccess"
    @error="handleError"
  />
</template>

<script setup>
import { PaymentForm } from "@easypayment/vuejs";

function handleSuccess(result) {
  // Redirect to hosted checkout page
  window.location.href = result.checkoutUrl;
}

function handleError(message) {
  console.error("Payment error:", message);
}
</script>
```

### 3. Use the Status Component

```vue
<template>
  <PaymentStatus
    :trx-id="transactionId"
    :poll-interval="3000"
    @completed="onPaymentCompleted"
    @failed="onPaymentFailed"
  />
</template>

<script setup>
import { ref } from "vue";
import { PaymentStatus } from "@easypayment/vuejs";

const transactionId = ref("trx_abc123");

function onPaymentCompleted() {
  console.log("Payment completed successfully!");
}

function onPaymentFailed(status) {
  console.error("Payment failed with status:", status);
}
</script>
```

---

## API Reference

### Plugin: `EasyPaymentPlugin`

Install the plugin to provide the global configuration to all composables and components.

```ts
app.use(EasyPaymentPlugin, {
  apiKey: "ep_live_xxx",        // Required
  baseUrl: "...",               // Optional, default: https://api.easypayment.io
  createEndpoint: "...",        // Optional, default: /api/easypayment/create
  verifyEndpoint: "...",        // Optional, default: /api/easypayment/verify
  timeout: 30000,               // Optional, default: 30000ms
});
```

---

### Composable: `useEasyPayment()`

Provides reactive state and functions for creating and verifying payments.

```ts
import { useEasyPayment } from "@easypayment/vuejs";

const {
  loading,        // Ref<boolean>
  error,          // Ref<string | null>
  payment,        // Ref<CreatePaymentResponse | null>
  verification,   // Ref<VerifyPaymentResponse | null>
  createPayment,  // (params) => Promise<CreatePaymentResponse | null>
  verifyPayment,  // (trxId) => Promise<VerifyPaymentResponse | null>
  reset,          // () => void
} = useEasyPayment();
```

#### `createPayment(params)`

```ts
const result = await createPayment({
  slug: "pro-plan",
  amount: 4999,
  method: "card",
  customerName: "Jane Doe",
  customerEmail: "jane@example.com",
  customerPhone: "+1234567890",
});

if (result) {
  console.log("Transaction ID:", result.trxId);
  console.log("Checkout URL:", result.checkoutUrl);
}
```

#### `verifyPayment(trxId)`

```ts
const verification = await verifyPayment("trx_abc123");

if (verification) {
  console.log("Status:", verification.status);
  console.log("Amount:", verification.amount);
}
```

---

### Composable: `usePaymentStatus(options?)`

Polls the payment verification endpoint until a terminal status is reached.

```ts
import { usePaymentStatus } from "@easypayment/vuejs";

const {
  status,         // Ref<PaymentStatus | null>
  polling,        // Ref<boolean>
  error,          // Ref<string | null>
  startPolling,   // (trxId: string) => void
  stopPolling,    // () => void
} = usePaymentStatus({
  interval: 3000,        // Poll every 3 seconds
  maxAttempts: 100,      // Stop after 100 attempts
  onSuccess: () => {     // Called when status is "completed"
    console.log("Payment completed!");
  },
  onFail: () => {        // Called when status is "failed" or "cancelled"
    console.log("Payment failed!");
  },
  onStatusChange: (status) => {
    console.log("Status changed to:", status);
  },
});

// Start polling
startPolling("trx_abc123");

// Stop polling manually
stopPolling();
```

---

### Component: `<PaymentForm />`

A fully styled, ready-to-use payment form component.

#### Props

| Prop           | Type                         | Required | Default     |
|----------------|------------------------------|----------|-------------|
| `slug`         | `string`                     | ✅       | —           |
| `amount`       | `number`                     | ✅       | —           |
| `currency`     | `string`                     | ❌       | `"USD"`     |
| `methods`      | `string[]`                   | ❌       | `["card"]`  |
| `submitLabel`  | `string`                     | ❌       | `"Pay Now"` |

#### Events

| Event      | Payload                       |
|------------|-------------------------------|
| `success`  | `CreatePaymentResponse`       |
| `error`    | `string`                      |

---

### Component: `<PaymentStatus />`

Displays the current payment status with auto-polling.

#### Props

| Prop           | Type     | Required | Default |
|----------------|----------|----------|---------|
| `trxId`        | `string` | ❌       | —       |
| `pollInterval` | `number` | ❌       | `3000`  |
| `maxAttempts`  | `number` | ❌       | `100`   |

#### Events

| Event           | Payload           |
|-----------------|-------------------|
| `statusChange`  | `PaymentStatus`   |
| `completed`     | —                 |
| `failed`        | `PaymentStatus`   |

---

## Nuxt Integration

### With Nuxt 3

1. Create a plugin file:

```ts
// plugins/easypayment.client.ts
import { defineNuxtPlugin } from "#app";
import { EasyPaymentPlugin } from "@easypayment/vuejs";

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(EasyPaymentPlugin, {
    apiKey: useRuntimeConfig().public.easypaymentApiKey,
  });
});
```

2. Add the runtime config:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    public: {
      easypaymentApiKey: process.env.EASYPAYMENT_API_KEY,
    },
  },
});
```

3. Create a server API route (Nuxt uses Nitro):

```ts
// server/api/easypayment/create.post.ts
import { EasyPaymentClient } from "@easypayment/nextjs/client";

// Alternatively, implement directly using $fetch to the Easy Payment API
export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  // Proxy the request to the Easy Payment gateway
  const result = await $fetch("https://api.easypayment.io/api/pay/create", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.EASYPAYMENT_API_KEY}`,
    },
    body,
  });

  return result;
});
```

4. Use the composables in your pages:

```vue
<!-- pages/checkout.vue -->
<script setup>
import { useEasyPayment } from "@easypayment/vuejs";

const { createPayment, loading, error } = useEasyPayment();

async function handlePay() {
  const result = await createPayment({
    slug: "pro-plan",
    amount: 4999,
    method: "card",
    customerName: "Jane Doe",
    customerEmail: "jane@example.com",
    customerPhone: "+1234567890",
  });

  if (result) {
    navigateTo(result.checkoutUrl, { external: true });
  }
}
</script>

<template>
  <div>
    <button @click="handlePay" :disabled="loading">
      {{ loading ? "Processing…" : "Pay $49.99" }}
    </button>
    <p v-if="error" class="text-red-500">{{ error }}</p>
  </div>
</template>
```

---

## Server-Side API Routes

The Vue.js composables and components communicate with your own server-side API routes (not the Easy Payment gateway directly) to keep your API key secure. You need to create these routes in your backend:

- `POST /api/easypayment/create` — Proxies to Easy Payment's `POST /api/pay/create`
- `GET /api/easypayment/verify/:trxId` — Proxies to Easy Payment's `GET /api/pay/verify/:trxId`

See the Next.js package's `app/api/` directory for reference implementations.

---

## TypeScript

This package is written in TypeScript and exports all types:

```ts
import type {
  EasyPaymentConfig,
  CreatePaymentParams,
  CreatePaymentResponse,
  VerifyPaymentResponse,
  PaymentStatus,
  UseEasyPaymentReturn,
  UsePaymentStatusReturn,
} from "@easypayment/vuejs";
```

---

## License

MIT © [Easy Payment](https://easypayment.io)
