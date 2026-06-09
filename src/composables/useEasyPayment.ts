/**
 * @fileoverview `useEasyPayment` composable for the Easy Payment Vue.js integration.
 *
 * Provides reactive state management and API call functions for creating
 * and verifying payments. Configuration is injected automatically via
 * the Vue plugin.
 *
 * @example
 * ```vue
 * <script setup>
 * import { useEasyPayment } from "@easypayment/vuejs";
 *
 * const { createPayment, verifyPayment, loading, error, payment } = useEasyPayment();
 *
 * async function handlePay() {
 *   const result = await createPayment({
 *     slug: "pro-plan",
 *     amount: 4999,
 *     method: "card",
 *     customerName: "Jane Doe",
 *     customerEmail: "jane@example.com",
 *     customerPhone: "+1234567890",
 *   });
 *   if (result) {
 *     window.location.href = result.checkoutUrl;
 *   }
 * }
 * </script>
 * ```
 */

import { ref, inject } from "vue";
import type {
  EasyPaymentConfig,
  CreatePaymentParams,
  CreatePaymentResponse,
  VerifyPaymentResponse,
  UseEasyPaymentReturn,
} from "../types";
import { EASY_PAYMENT_CONFIG_KEY } from "../plugin";

// ---------------------------------------------------------------------------
// Composable
// ---------------------------------------------------------------------------

/**
 * Composable for performing Easy Payment operations in Vue components.
 *
 * Communicates with your own server-side API routes (not the gateway
 * directly) to keep the API key secure.
 */
export function useEasyPayment(): UseEasyPaymentReturn {
  // Retrieve the global configuration provided by the plugin.
  const config = inject(EASY_PAYMENT_CONFIG_KEY) as EasyPaymentConfig | undefined;

  if (!config) {
    console.warn(
      "[EasyPayment] useEasyPayment() was called without installing the " +
        "EasyPaymentPlugin. Call app.use(EasyPaymentPlugin, { apiKey: '...' }) first."
    );
  }

  const createEndpoint = config?.createEndpoint ?? "/api/easypayment/create";
  const verifyEndpoint = config?.verifyEndpoint ?? "/api/easypayment/verify";

  // Reactive state
  const loading = ref(false);
  const error = ref<string | null>(null);
  const payment = ref<CreatePaymentResponse | null>(null);
  const verification = ref<VerifyPaymentResponse | null>(null);

  /**
   * Create a new payment by calling the local API route.
   */
  async function createPayment(
    params: CreatePaymentParams
  ): Promise<CreatePaymentResponse | null> {
    loading.value = true;
    error.value = null;

    try {
      const res = await fetch(createEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      const data = await res.json();

      if (!res.ok) {
        const message =
          data.error ?? `Payment creation failed (status ${res.status}).`;
        error.value = message;
        return null;
      }

      payment.value = data;
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Network error occurred.";
      error.value = message;
      return null;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Verify a payment by calling the local API route.
   */
  async function verifyPayment(
    trxId: string
  ): Promise<VerifyPaymentResponse | null> {
    loading.value = true;
    error.value = null;

    try {
      const res = await fetch(
        `${verifyEndpoint}/${encodeURIComponent(trxId)}`,
        { method: "GET" }
      );

      const data = await res.json();

      if (!res.ok) {
        const message =
          data.error ?? `Payment verification failed (status ${res.status}).`;
        error.value = message;
        return null;
      }

      verification.value = data;
      return data;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Network error occurred.";
      error.value = message;
      return null;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Reset composable state to initial values.
   */
  function reset(): void {
    loading.value = false;
    error.value = null;
    payment.value = null;
    verification.value = null;
  }

  return {
    loading,
    error,
    payment,
    verification,
    createPayment,
    verifyPayment,
    reset,
  };
}
