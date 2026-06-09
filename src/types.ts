/**
 * @fileoverview TypeScript type definitions for the Easy Payment Vue.js integration.
 *
 * Defines all request/response interfaces, configuration types,
 * and composable return types used throughout the package.
 */

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/**
 * Global configuration for the Easy Payment Vue plugin.
 * Provided via `app.use(EasyPaymentPlugin, config)` and injected
 * into composables automatically.
 */
export interface EasyPaymentConfig {
  /** Your Easy Payment API key (required). */
  apiKey: string;
  /** Base URL of the Easy Payment API. Defaults to `https://api.easypayment.io`. */
  baseUrl?: string;
  /** Request timeout in milliseconds. Defaults to `30_000`. */
  timeout?: number;
  /** Path to your server-side create-payment endpoint. Defaults to `/api/easypayment/create`. */
  createEndpoint?: string;
  /** Path to your server-side verify-payment endpoint. Defaults to `/api/easypayment/verify`. */
  verifyEndpoint?: string;
  /** Webhook secret for server-side verification (not used client-side). */
  webhookSecret?: string;
}

// ---------------------------------------------------------------------------
// Payment Creation
// ---------------------------------------------------------------------------

/** Parameters required to create a new payment. */
export interface CreatePaymentParams {
  /** Unique slug identifying the product or service. */
  slug: string;
  /** Payment amount in the smallest currency unit (e.g., cents). */
  amount: number;
  /** Payment method — e.g. `"card"`, `"bank_transfer"`, `"mobile_pay"`. */
  method: string;
  /** Full name of the customer. */
  customerName: string;
  /** Email address of the customer. */
  customerEmail: string;
  /** Phone number of the customer (E.164 recommended). */
  customerPhone: string;
}

/** Response returned after successfully creating a payment. */
export interface CreatePaymentResponse {
  /** The unique transaction ID assigned by Easy Payment. */
  trxId: string;
  /** Current status of the payment. */
  status: PaymentStatus;
  /** URL the customer should visit to complete the payment. */
  checkoutUrl: string;
  /** ISO-8601 timestamp of creation. */
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Payment Verification
// ---------------------------------------------------------------------------

/** Response returned when verifying a payment. */
export interface VerifyPaymentResponse {
  /** The transaction ID that was verified. */
  trxId: string;
  /** Current status of the payment. */
  status: PaymentStatus;
  /** Payment amount in the smallest currency unit. */
  amount: number;
  /** Currency code (ISO 4217). */
  currency: string;
  /** Payment method used. */
  method: string;
  /** ISO-8601 timestamp when the payment was completed. */
  paidAt: string | null;
}

// ---------------------------------------------------------------------------
// Enums / Literal Unions
// ---------------------------------------------------------------------------

/** Possible statuses for a payment. */
export type PaymentStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

// ---------------------------------------------------------------------------
// Composable Return Types
// ---------------------------------------------------------------------------

/** Return type of the `useEasyPayment` composable. */
export interface UseEasyPaymentReturn {
  /** Whether a request is currently in flight. */
  loading: import("vue").Ref<boolean>;
  /** The most recent error, or `null`. */
  error: import("vue").Ref<string | null>;
  /** The most recent create-payment response, or `null`. */
  payment: import("vue").Ref<CreatePaymentResponse | null>;
  /** The most recent verify-payment response, or `null`. */
  verification: import("vue").Ref<VerifyPaymentResponse | null>;
  /** Trigger a new payment. */
  createPayment: (params: CreatePaymentParams) => Promise<CreatePaymentResponse | null>;
  /** Verify an existing payment by transaction ID. */
  verifyPayment: (trxId: string) => Promise<VerifyPaymentResponse | null>;
  /** Reset state to initial values. */
  reset: () => void;
}

/** Return type of the `usePaymentStatus` composable. */
export interface UsePaymentStatusReturn {
  /** Current payment status (reactive). */
  status: import("vue").Ref<PaymentStatus | null>;
  /** Whether the composable is currently polling. */
  polling: import("vue").Ref<boolean>;
  /** The most recent error, or `null`. */
  error: import("vue").Ref<string | null>;
  /** Start polling for payment status. */
  startPolling: (trxId: string) => void;
  /** Stop polling. */
  stopPolling: () => void;
}
