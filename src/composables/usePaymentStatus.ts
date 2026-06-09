/**
 * @fileoverview `usePaymentStatus` composable for polling payment status.
 *
 * Periodically polls the payment verification endpoint until the
 * payment reaches a terminal state (`completed`, `failed`, `cancelled`)
 * or the polling is manually stopped.
 *
 * @example
 * ```vue
 * <script setup>
 * import { usePaymentStatus } from "@easypayment/vuejs";
 *
 * const { status, polling, startPolling, stopPolling } = usePaymentStatus({
 *   interval: 3000,
 *   onSuccess: () => { console.log("Payment completed!") },
 *   onFail: () => { console.log("Payment failed!") },
 * });
 *
 * // Start polling after creating a payment
 * startPolling("trx_abc123");
 * </script>
 * ```
 */

import { ref, inject, onUnmounted } from "vue";
import type { EasyPaymentConfig, PaymentStatus, UsePaymentStatusReturn } from "../types";
import { EASY_PAYMENT_CONFIG_KEY } from "../plugin";

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------

/** Options for the `usePaymentStatus` composable. */
export interface UsePaymentStatusOptions {
  /** Polling interval in milliseconds. Defaults to `3000`. */
  interval?: number;
  /** Maximum number of polling attempts before stopping. Defaults to `100`. */
  maxAttempts?: number;
  /** Callback invoked when the payment reaches `completed` status. */
  onSuccess?: () => void;
  /** Callback invoked when the payment reaches `failed` or `cancelled` status. */
  onFail?: () => void;
  /** Callback invoked on every status update. */
  onStatusChange?: (status: PaymentStatus) => void;
}

// ---------------------------------------------------------------------------
// Terminal statuses
// ---------------------------------------------------------------------------

const TERMINAL_STATUSES: PaymentStatus[] = ["completed", "failed", "cancelled"];

// ---------------------------------------------------------------------------
// Composable
// ---------------------------------------------------------------------------

/**
 * Composable for polling the payment status at a regular interval.
 *
 * Automatically stops polling when a terminal status is reached or when
 * the component is unmounted.
 */
export function usePaymentStatus(
  options: UsePaymentStatusOptions = {}
): UsePaymentStatusReturn {
  const config = inject(EASY_PAYMENT_CONFIG_KEY) as EasyPaymentConfig | undefined;

  const verifyEndpoint = config?.verifyEndpoint ?? "/api/easypayment/verify";

  // Reactive state
  const status = ref<PaymentStatus | null>(null);
  const polling = ref(false);
  const error = ref<string | null>(null);

  // Internal state
  let intervalId: ReturnType<typeof setInterval> | null = null;
  let attemptCount = 0;

  const interval = options.interval ?? 3000;
  const maxAttempts = options.maxAttempts ?? 100;

  /**
   * Fetch the current payment status from the verification endpoint.
   */
  async function fetchStatus(trxId: string): Promise<void> {
    try {
      const res = await fetch(
        `${verifyEndpoint}/${encodeURIComponent(trxId)}`,
        { method: "GET" }
      );

      const data = await res.json();

      if (!res.ok) {
        error.value =
          data.error ?? `Verification failed (status ${res.status}).`;
        return;
      }

      const newStatus = data.status as PaymentStatus;
      status.value = newStatus;

      if (options.onStatusChange) {
        options.onStatusChange(newStatus);
      }

      // Stop polling on terminal status.
      if (TERMINAL_STATUSES.includes(newStatus)) {
        stopPolling();

        if (newStatus === "completed" && options.onSuccess) {
          options.onSuccess();
        } else if (
          (newStatus === "failed" || newStatus === "cancelled") &&
          options.onFail
        ) {
          options.onFail();
        }
      }
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Network error occurred.";
    }
  }

  /**
   * Start polling for payment status.
   */
  function startPolling(trxId: string): void {
    // Stop any existing polling first.
    stopPolling();

    polling.value = true;
    error.value = null;
    attemptCount = 0;

    // Perform an immediate check.
    fetchStatus(trxId);

    // Set up the interval.
    intervalId = setInterval(() => {
      attemptCount++;

      if (attemptCount >= maxAttempts) {
        stopPolling();
        error.value = "Polling timed out — maximum attempts reached.";
        return;
      }

      fetchStatus(trxId);
    }, interval);
  }

  /**
   * Stop polling.
   */
  function stopPolling(): void {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
    polling.value = false;
  }

  // Clean up on unmount.
  onUnmounted(() => {
    stopPolling();
  });

  return {
    status,
    polling,
    error,
    startPolling,
    stopPolling,
  };
}
