const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  ORDER_STATUS,
  ALL_VALID_STATUSES,
  isValidStatus,
  canTransition,
  getAllowedTransitions,
  shouldRestoreInventoryOnCancel,
  getInitialStatusForPaymentMode,
  validateStatusUpdate,
} = require('../utils/orderStatus');

describe('orderStatus', () => {
  describe('isValidStatus', () => {
    it('accepts all manual workflow statuses', () => {
      for (const status of [
        ORDER_STATUS.PAYMENT_PENDING,
        ORDER_STATUS.PAID,
        ORDER_STATUS.OUT_FOR_DELIVERY,
        ORDER_STATUS.COMPLETED,
        ORDER_STATUS.CANCELLED,
      ]) {
        assert.equal(isValidStatus(status), true);
      }
    });

    it('accepts legacy statuses', () => {
      assert.equal(isValidStatus(ORDER_STATUS.CONFIRMED), true);
      assert.equal(isValidStatus(ORDER_STATUS.PREPARING), true);
      assert.equal(isValidStatus(ORDER_STATUS.PENDING), true);
      assert.equal(isValidStatus(ORDER_STATUS.PAYMENT_FAILED), true);
    });

    it('rejects unknown statuses', () => {
      assert.equal(isValidStatus('shipped'), false);
      assert.equal(isValidStatus(''), false);
      assert.equal(isValidStatus(null), false);
    });
  });

  describe('getInitialStatusForPaymentMode', () => {
    it('returns payment_pending for cod (manual UPI)', () => {
      assert.equal(getInitialStatusForPaymentMode('cod'), ORDER_STATUS.PAYMENT_PENDING);
    });

    it('returns payment_pending for razorpay', () => {
      assert.equal(getInitialStatusForPaymentMode('razorpay'), ORDER_STATUS.PAYMENT_PENDING);
    });

    it('returns pending for unknown modes', () => {
      assert.equal(getInitialStatusForPaymentMode('other'), ORDER_STATUS.PENDING);
    });
  });

  describe('manual workflow transitions (happy path)', () => {
    it('allows payment_pending → paid → out_for_delivery → completed', () => {
      assert.equal(canTransition(ORDER_STATUS.PAYMENT_PENDING, ORDER_STATUS.PAID), true);
      assert.equal(canTransition(ORDER_STATUS.PAID, ORDER_STATUS.OUT_FOR_DELIVERY), true);
      assert.equal(canTransition(ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.COMPLETED), true);
    });

    it('blocks skipping steps', () => {
      assert.equal(canTransition(ORDER_STATUS.PAYMENT_PENDING, ORDER_STATUS.OUT_FOR_DELIVERY), false);
      assert.equal(canTransition(ORDER_STATUS.PAYMENT_PENDING, ORDER_STATUS.COMPLETED), false);
      assert.equal(canTransition(ORDER_STATUS.PAID, ORDER_STATUS.COMPLETED), false);
      assert.equal(canTransition(ORDER_STATUS.PAID, ORDER_STATUS.PREPARING), false);
    });
  });

  describe('cancellation transitions', () => {
    it('allows cancel from payment_pending and paid', () => {
      assert.equal(canTransition(ORDER_STATUS.PAYMENT_PENDING, ORDER_STATUS.CANCELLED), true);
      assert.equal(canTransition(ORDER_STATUS.PAID, ORDER_STATUS.CANCELLED), true);
    });

    it('allows cancel from out_for_delivery', () => {
      assert.equal(canTransition(ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.CANCELLED), true);
    });

    it('blocks cancel from terminal statuses', () => {
      assert.equal(canTransition(ORDER_STATUS.COMPLETED, ORDER_STATUS.CANCELLED), false);
      assert.equal(canTransition(ORDER_STATUS.CANCELLED, ORDER_STATUS.PAID), false);
    });
  });

  describe('legacy confirmed transitions', () => {
    it('allows confirmed → out_for_delivery, completed, cancelled', () => {
      assert.equal(canTransition(ORDER_STATUS.CONFIRMED, ORDER_STATUS.OUT_FOR_DELIVERY), true);
      assert.equal(canTransition(ORDER_STATUS.CONFIRMED, ORDER_STATUS.COMPLETED), true);
      assert.equal(canTransition(ORDER_STATUS.CONFIRMED, ORDER_STATUS.CANCELLED), true);
    });

    it('blocks confirmed → paid (already paid-equivalent)', () => {
      assert.equal(canTransition(ORDER_STATUS.CONFIRMED, ORDER_STATUS.PAID), false);
    });
  });

  describe('legacy preparing transitions', () => {
    it('allows preparing → out_for_delivery, completed, cancelled', () => {
      assert.equal(canTransition(ORDER_STATUS.PREPARING, ORDER_STATUS.OUT_FOR_DELIVERY), true);
      assert.equal(canTransition(ORDER_STATUS.PREPARING, ORDER_STATUS.COMPLETED), true);
      assert.equal(canTransition(ORDER_STATUS.PREPARING, ORDER_STATUS.CANCELLED), true);
    });
  });

  describe('legacy pending transitions', () => {
    it('allows pending → payment_pending or cancelled', () => {
      assert.equal(canTransition(ORDER_STATUS.PENDING, ORDER_STATUS.PAYMENT_PENDING), true);
      assert.equal(canTransition(ORDER_STATUS.PENDING, ORDER_STATUS.CANCELLED), true);
    });
  });

  describe('terminal statuses', () => {
    it('completed and cancelled have no outgoing transitions', () => {
      assert.deepEqual(getAllowedTransitions(ORDER_STATUS.COMPLETED), []);
      assert.deepEqual(getAllowedTransitions(ORDER_STATUS.CANCELLED), []);
    });
  });

  describe('shouldRestoreInventoryOnCancel', () => {
    it('restores from statuses where inventory was deducted', () => {
      assert.equal(shouldRestoreInventoryOnCancel(ORDER_STATUS.PAYMENT_PENDING), true);
      assert.equal(shouldRestoreInventoryOnCancel(ORDER_STATUS.PAID), true);
      assert.equal(shouldRestoreInventoryOnCancel(ORDER_STATUS.PREPARING), true);
      assert.equal(shouldRestoreInventoryOnCancel(ORDER_STATUS.OUT_FOR_DELIVERY), true);
      assert.equal(shouldRestoreInventoryOnCancel(ORDER_STATUS.CONFIRMED), true);
    });

    it('does not restore from terminal or non-deducted statuses', () => {
      assert.equal(shouldRestoreInventoryOnCancel(ORDER_STATUS.COMPLETED), false);
      assert.equal(shouldRestoreInventoryOnCancel(ORDER_STATUS.CANCELLED), false);
      assert.equal(shouldRestoreInventoryOnCancel(ORDER_STATUS.PENDING), false);
      assert.equal(shouldRestoreInventoryOnCancel(ORDER_STATUS.PAYMENT_FAILED), false);
    });
  });

  describe('validateStatusUpdate', () => {
    it('returns ok for valid transition', () => {
      const result = validateStatusUpdate(ORDER_STATUS.PAYMENT_PENDING, ORDER_STATUS.PAID);
      assert.deepEqual(result, { ok: true });
    });

    it('rejects missing status', () => {
      const result = validateStatusUpdate(ORDER_STATUS.PAYMENT_PENDING, '');
      assert.equal(result.ok, false);
      assert.match(result.error, /required/i);
    });

    it('rejects invalid target status', () => {
      const result = validateStatusUpdate(ORDER_STATUS.PAYMENT_PENDING, 'invalid');
      assert.equal(result.ok, false);
      assert.match(result.error, /Invalid status/);
      for (const s of ALL_VALID_STATUSES) {
        assert.match(result.error, new RegExp(s));
      }
    });

    it('rejects invalid transition with helpful message', () => {
      const result = validateStatusUpdate(ORDER_STATUS.PAYMENT_PENDING, ORDER_STATUS.COMPLETED);
      assert.equal(result.ok, false);
      assert.match(result.error, /Cannot transition/);
      assert.match(result.error, /paid/);
    });

    it('rejects no-op transition', () => {
      const result = validateStatusUpdate(ORDER_STATUS.PAID, ORDER_STATUS.PAID);
      assert.equal(result.ok, false);
    });
  });
});
