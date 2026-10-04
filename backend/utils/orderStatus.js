/**
 * Order status constants and transition rules (manual UPI workflow).
 * Single source of truth for backend validation.
 */

/** @typedef {typeof ORDER_STATUS[keyof typeof ORDER_STATUS]} OrderStatusValue */

const ORDER_STATUS = Object.freeze({
  PAYMENT_PENDING: 'payment_pending',
  PAID: 'paid',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  /** @deprecated Legacy — existing rows only; transition out to out_for_delivery/completed/cancelled */
  PREPARING: 'preparing',
  /** @deprecated Legacy — treat as paid in UI/transitions */
  CONFIRMED: 'confirmed',
  /** Legacy initial status */
  PENDING: 'pending',
  /** Razorpay legacy — not part of manual workflow */
  PAYMENT_FAILED: 'payment_failed',
});

/** Manual workflow statuses (new orders use this lifecycle). */
const MANUAL_WORKFLOW_STATUSES = Object.freeze([
  ORDER_STATUS.PAYMENT_PENDING,
  ORDER_STATUS.PAID,
  ORDER_STATUS.OUT_FOR_DELIVERY,
  ORDER_STATUS.COMPLETED,
  ORDER_STATUS.CANCELLED,
]);

/** All statuses that may exist in the database. */
const ALL_VALID_STATUSES = Object.freeze([
  ...MANUAL_WORKFLOW_STATUSES,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.CONFIRMED,
  ORDER_STATUS.PENDING,
  ORDER_STATUS.PAYMENT_FAILED,
]);

const TERMINAL_STATUSES = Object.freeze([
  ORDER_STATUS.COMPLETED,
  ORDER_STATUS.CANCELLED,
]);

/**
 * Allowed next statuses per current status.
 * @type {Readonly<Record<string, readonly string[]>>}
 */
const STATUS_TRANSITIONS = Object.freeze({
  [ORDER_STATUS.PAYMENT_PENDING]: [ORDER_STATUS.PAID, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PAID]: [ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.OUT_FOR_DELIVERY]: [ORDER_STATUS.COMPLETED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.COMPLETED]: [],
  [ORDER_STATUS.CANCELLED]: [],
  /** Legacy: drain existing preparing rows */
  [ORDER_STATUS.PREPARING]: [
    ORDER_STATUS.OUT_FOR_DELIVERY,
    ORDER_STATUS.COMPLETED,
    ORDER_STATUS.CANCELLED,
  ],
  /** Legacy: equivalent to paid, plus direct complete shortcut */
  [ORDER_STATUS.CONFIRMED]: [
    ORDER_STATUS.OUT_FOR_DELIVERY,
    ORDER_STATUS.COMPLETED,
    ORDER_STATUS.CANCELLED,
  ],
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.PAYMENT_PENDING, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PAYMENT_FAILED]: [],
});

/**
 * Statuses where inventory was deducted and should be restored on cancel.
 */
const INVENTORY_RESTORE_ON_CANCEL_FROM = Object.freeze([
  ORDER_STATUS.PAYMENT_PENDING,
  ORDER_STATUS.PAID,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.OUT_FOR_DELIVERY,
  ORDER_STATUS.CONFIRMED,
]);

/**
 * @param {string | null | undefined} status
 * @returns {boolean}
 */
function isValidStatus(status) {
  if (!status || typeof status !== 'string') return false;
  return ALL_VALID_STATUSES.includes(status.trim());
}

/**
 * @param {string | null | undefined} fromStatus
 * @param {string | null | undefined} toStatus
 * @returns {boolean}
 */
function canTransition(fromStatus, toStatus) {
  if (!fromStatus || !toStatus || fromStatus === toStatus) return false;
  if (!isValidStatus(toStatus)) return false;
  const allowed = STATUS_TRANSITIONS[fromStatus];
  if (!allowed) return false;
  return allowed.includes(toStatus);
}

/**
 * @param {string | null | undefined} fromStatus
 * @returns {string[]}
 */
function getAllowedTransitions(fromStatus) {
  if (!fromStatus || !STATUS_TRANSITIONS[fromStatus]) return [];
  return [...STATUS_TRANSITIONS[fromStatus]];
}

/**
 * Whether inventory should be restored when moving to cancelled.
 * @param {string | null | undefined} currentStatus
 * @returns {boolean}
 */
function shouldRestoreInventoryOnCancel(currentStatus) {
  if (!currentStatus) return false;
  return INVENTORY_RESTORE_ON_CANCEL_FROM.includes(currentStatus);
}

/**
 * Initial order status for a payment mode at creation time.
 * @param {string} paymentMode
 * @returns {string}
 */
function getInitialStatusForPaymentMode(paymentMode) {
  if (paymentMode === 'razorpay') {
    return ORDER_STATUS.PAYMENT_PENDING;
  }
  if (paymentMode === 'cod') {
    return ORDER_STATUS.PAYMENT_PENDING;
  }
  return ORDER_STATUS.PENDING;
}

/**
 * Validate an admin status update request.
 * @param {string} currentStatus
 * @param {string} newStatus
 * @returns {{ ok: true } | { ok: false, error: string }}
 */
function validateStatusUpdate(currentStatus, newStatus) {
  if (!newStatus || typeof newStatus !== 'string') {
    return { ok: false, error: 'Status is required' };
  }

  const normalizedNew = newStatus.trim();

  if (!isValidStatus(normalizedNew)) {
    return {
      ok: false,
      error: `Invalid status. Must be one of: ${ALL_VALID_STATUSES.join(', ')}`,
    };
  }

  if (!canTransition(currentStatus, normalizedNew)) {
    const allowed = getAllowedTransitions(currentStatus);
    const hint =
      allowed.length > 0
        ? ` Allowed transitions: ${allowed.join(', ')}.`
        : ' This order status cannot be changed.';
    return {
      ok: false,
      error: `Cannot transition from "${currentStatus}" to "${normalizedNew}".${hint}`,
    };
  }

  return { ok: true };
}

module.exports = {
  ORDER_STATUS,
  MANUAL_WORKFLOW_STATUSES,
  ALL_VALID_STATUSES,
  TERMINAL_STATUSES,
  STATUS_TRANSITIONS,
  INVENTORY_RESTORE_ON_CANCEL_FROM,
  isValidStatus,
  canTransition,
  getAllowedTransitions,
  shouldRestoreInventoryOnCancel,
  getInitialStatusForPaymentMode,
  validateStatusUpdate,
};
