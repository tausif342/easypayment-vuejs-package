/**
 * @fileoverview Main entry point for the @easypayment/vuejs package.
 *
 * Re-exports the Vue plugin, composables, and TypeScript types.
 *
 * @example
 * ```ts
 * // Plugin setup (main.ts)
 * import { EasyPaymentPlugin } from "@easypayment/vuejs";
 * app.use(EasyPaymentPlugin, { apiKey: "ep_live_xxx" });
 *
 * // Composable usage (component)
 * import { useEasyPayment, usePaymentStatus } from "@easypayment/vuejs";
 * ```
 */

// Vue plugin
export { EasyPaymentPlugin, EASY_PAYMENT_CONFIG_KEY } from "./plugin";

// Composables
export { useEasyPayment } from "./composables/useEasyPayment";
export { usePaymentStatus } from "./composables/usePaymentStatus";
export type { UsePaymentStatusOptions } from "./composables/usePaymentStatus";

// Type definitions
export type {
  EasyPaymentConfig,
  CreatePaymentParams,
  CreatePaymentResponse,
  VerifyPaymentResponse,
  PaymentStatus,
  UseEasyPaymentReturn,
  UsePaymentStatusReturn,
} from "./types";
