<!--
  @fileoverview Payment status display component for Easy Payment.

  Shows the current payment status with appropriate styling and
  automatically polls for status updates when a `trxId` is provided.

  @example
  ```vue
  <PaymentStatus
    trx-id="trx_abc123"
    :poll-interval="3000"
    @completed="handleCompleted"
    @failed="handleFailed"
  />
  ```
-->

<script setup lang="ts">
import { watch } from "vue";
import { usePaymentStatus } from "../composables/usePaymentStatus";
import type { PaymentStatus as PaymentStatusType } from "../types";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface Props {
  /** Transaction ID to monitor. Set to start polling. */
  trxId?: string;
  /** Polling interval in milliseconds. Defaults to `3000`. */
  pollInterval?: number;
  /** Maximum polling attempts. Defaults to `100`. */
  maxAttempts?: number;
}

const props = withDefaults(defineProps<Props>(), {
  trxId: undefined,
  pollInterval: 3000,
  maxAttempts: 100,
});

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

const emit = defineEmits<{
  /** Fired when the payment status changes. */
  statusChange: [status: PaymentStatusType];
  /** Fired when payment reaches `completed` status. */
  completed: [];
  /** Fired when payment reaches `failed` or `cancelled` status. */
  failed: [status: PaymentStatusType];
}>();

// ---------------------------------------------------------------------------
// Composable
// ---------------------------------------------------------------------------

const { status, polling, error, startPolling, stopPolling } = usePaymentStatus({
  interval: props.pollInterval,
  maxAttempts: props.maxAttempts,
  onStatusChange: (newStatus: PaymentStatusType) => {
    emit("statusChange", newStatus);
  },
  onSuccess: () => {
    emit("completed");
  },
  onFail: () => {
    if (status.value) {
      emit("failed", status.value);
    }
  },
});

// ---------------------------------------------------------------------------
// Auto-start polling when trxId changes
// ---------------------------------------------------------------------------

watch(
  () => props.trxId,
  (newTrxId) => {
    if (newTrxId) {
      startPolling(newTrxId);
    } else {
      stopPolling();
    }
  },
  { immediate: true }
);

// ---------------------------------------------------------------------------
// Status helpers
// ---------------------------------------------------------------------------

/** Map status to display label. */
const statusLabels: Record<string, string> = {
  pending: "⏳ Pending",
  processing: "🔄 Processing",
  completed: "✅ Completed",
  failed: "❌ Failed",
  cancelled: "🚫 Cancelled",
};

/** Map status to CSS class name. */
function statusClass(s: string | null): string {
  if (!s) return "ep-status--unknown";
  return `ep-status--${s}`;
}
</script>

<template>
  <div class="easypayment-status">
    <!-- Status display -->
    <div :class="['ep-status-card', statusClass(status)]">
      <!-- Icon area -->
      <div class="ep-status-icon">
        <span v-if="status === 'completed'" class="ep-icon ep-icon--success">✓</span>
        <span v-else-if="status === 'failed'" class="ep-icon ep-icon--fail">✗</span>
        <span v-else-if="status === 'cancelled'" class="ep-icon ep-icon--cancel">⊘</span>
        <span v-else-if="polling" class="ep-icon ep-icon--spinner">⟳</span>
        <span v-else class="ep-icon ep-icon--unknown">?</span>
      </div>

      <!-- Status text -->
      <div class="ep-status-text">
        <p class="ep-status-label">
          {{ status ? statusLabels[status] : 'Awaiting payment…' }}
        </p>
        <p v-if="trxId" class="ep-status-trxid">
          Transaction: {{ trxId }}
        </p>
      </div>
    </div>

    <!-- Polling indicator -->
    <p v-if="polling" class="ep-polling-note">
      Checking payment status…
    </p>

    <!-- Error display -->
    <p v-if="error" class="ep-status-error" role="alert">
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
.easypayment-status {
  max-width: 480px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.ep-status-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background-color: #ffffff;
}

.ep-status--completed {
  border-color: #10b981;
  background-color: #ecfdf5;
}

.ep-status--failed {
  border-color: #ef4444;
  background-color: #fef2f2;
}

.ep-status--cancelled {
  border-color: #f59e0b;
  background-color: #fffbeb;
}

.ep-status--pending,
.ep-status--processing {
  border-color: #3b82f6;
  background-color: #eff6ff;
}

.ep-status-icon {
  flex-shrink: 0;
}

.ep-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  font-size: 24px;
  font-weight: 700;
}

.ep-icon--success {
  background-color: #d1fae5;
  color: #059669;
}

.ep-icon--fail {
  background-color: #fee2e2;
  color: #dc2626;
}

.ep-icon--cancel {
  background-color: #fef3c7;
  color: #d97706;
}

.ep-icon--spinner {
  background-color: #dbeafe;
  color: #2563eb;
  animation: ep-spin 1s linear infinite;
}

.ep-icon--unknown {
  background-color: #f3f4f6;
  color: #6b7280;
}

@keyframes ep-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.ep-status-text {
  flex: 1;
}

.ep-status-label {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.ep-status-trxid {
  font-size: 13px;
  color: #6b7280;
  margin: 4px 0 0;
  font-family: "SF Mono", "Fira Code", monospace;
}

.ep-polling-note {
  margin-top: 8px;
  font-size: 13px;
  color: #6b7280;
  text-align: center;
}

.ep-status-error {
  margin-top: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  font-size: 14px;
}
</style>
