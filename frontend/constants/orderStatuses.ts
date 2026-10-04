export type OrderStatusValue =
  | 'payment_pending'
  | 'paid'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled'
  | 'preparing'
  | 'confirmed'
  | 'pending'
  | 'payment_failed'

export const ORDER_STATUS = {
  PAYMENT_PENDING: 'payment_pending',
  PAID: 'paid',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  /** Legacy — existing rows only */
  PREPARING: 'preparing',
  CONFIRMED: 'confirmed',
  PENDING: 'pending',
  PAYMENT_FAILED: 'payment_failed',
} as const

/** Operational labels for admin screens (workflow terminology). */
export const ORDER_STATUS_ADMIN_LABELS: Record<OrderStatusValue, string> = {
  pending: 'Pending',
  payment_pending: 'Payment Pending',
  paid: 'Paid',
  out_for_delivery: 'Out For Delivery',
  completed: 'Completed',
  cancelled: 'Cancelled',
  confirmed: 'Paid',
  preparing: 'Preparing',
  payment_failed: 'Payment Failed',
}

/** Customer-facing friendly labels — single place to update for UI, email, etc. */
export const ORDER_STATUS_CUSTOMER_LABELS: Record<OrderStatusValue, string> = {
  payment_pending: 'Awaiting Payment',
  paid: 'Payment Received',
  preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery',
  completed: 'Delivered',
  cancelled: 'Cancelled',
  confirmed: 'Payment Received',
  pending: 'Pending',
  payment_failed: 'Payment Failed',
}

/** All statuses shown in admin UI (includes legacy). */
export const ORDER_STATUS_OPTIONS: { value: OrderStatusValue; label: string }[] = [
  { value: 'pending', label: ORDER_STATUS_ADMIN_LABELS.pending },
  { value: 'payment_pending', label: ORDER_STATUS_ADMIN_LABELS.payment_pending },
  { value: 'paid', label: ORDER_STATUS_ADMIN_LABELS.paid },
  { value: 'out_for_delivery', label: ORDER_STATUS_ADMIN_LABELS.out_for_delivery },
  { value: 'completed', label: ORDER_STATUS_ADMIN_LABELS.completed },
  { value: 'cancelled', label: ORDER_STATUS_ADMIN_LABELS.cancelled },
  { value: 'confirmed', label: ORDER_STATUS_ADMIN_LABELS.confirmed },
  { value: 'preparing', label: ORDER_STATUS_ADMIN_LABELS.preparing },
  { value: 'payment_failed', label: ORDER_STATUS_ADMIN_LABELS.payment_failed },
]

/** Mirrors backend/utils/orderStatus.js */
export const STATUS_TRANSITIONS: Record<string, OrderStatusValue[]> = {
  payment_pending: ['paid', 'cancelled'],
  paid: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
  preparing: ['out_for_delivery', 'completed', 'cancelled'],
  confirmed: ['out_for_delivery', 'completed', 'cancelled'],
  pending: ['payment_pending', 'cancelled'],
  payment_failed: [],
}

export function getAdminOrderStatusLabel(status: string | null | undefined): string {
  if (!status) return ORDER_STATUS_ADMIN_LABELS.pending
  return ORDER_STATUS_ADMIN_LABELS[status as OrderStatusValue] ?? status
}

export function getCustomerOrderStatusLabel(status: string | null | undefined): string {
  if (!status) return ORDER_STATUS_CUSTOMER_LABELS.pending
  return ORDER_STATUS_CUSTOMER_LABELS[status as OrderStatusValue] ?? status
}

export function getAllowedTransitions(fromStatus: string | null | undefined): OrderStatusValue[] {
  if (!fromStatus || !STATUS_TRANSITIONS[fromStatus]) return []
  return [...STATUS_TRANSITIONS[fromStatus]]
}

export function canTransition(fromStatus: string, toStatus: string): boolean {
  if (!fromStatus || !toStatus || fromStatus === toStatus) return false
  return getAllowedTransitions(fromStatus).includes(toStatus as OrderStatusValue)
}

export function getAvailableStatusOptions(currentStatus: string) {
  const allowed = new Set(getAllowedTransitions(currentStatus))
  return ORDER_STATUS_OPTIONS.filter((s) => allowed.has(s.value))
}

/** Admin table/modal badge classes (Tailwind). */
export function getAdminStatusBadgeClass(status: string): string {
  const styles: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    payment_pending: 'bg-orange-100 text-orange-800',
    paid: 'bg-green-100 text-green-800',
    preparing: 'bg-blue-100 text-blue-800',
    out_for_delivery: 'bg-indigo-100 text-indigo-800',
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    completed: 'bg-gray-100 text-gray-800',
    payment_failed: 'bg-red-100 text-red-800',
  }
  return styles[status] || 'bg-gray-100 text-gray-800'
}

/** Customer list badge classes (Tailwind). */
export function getCustomerStatusBadgeClass(status: string): string {
  if (
    status === 'paid' ||
    status === 'confirmed' ||
    status === 'completed' ||
    status === 'preparing' ||
    status === 'out_for_delivery'
  ) {
    return 'bg-green-100 text-green-800'
  }
  if (status === 'payment_failed' || status === 'cancelled') {
    return 'bg-red-100 text-red-800'
  }
  return 'bg-yellow-100 text-yellow-800'
}

/** Inline text color for compact customer views (e.g. track-order). */
export function getCustomerStatusTextClass(status: string): string {
  if (status === 'payment_failed' || status === 'cancelled') {
    return 'text-red-600'
  }
  if (
    status === 'paid' ||
    status === 'confirmed' ||
    status === 'completed' ||
    status === 'preparing' ||
    status === 'out_for_delivery'
  ) {
    return 'text-green-600'
  }
  return 'text-yellow-600'
}

/** Status accent on order confirmation page. */
export function getConfirmationStatusTextClass(status: string): string {
  if (status === 'cancelled' || status === 'payment_failed') return 'text-red-600'
  if (status === 'completed') return 'text-gray-700'
  if (
    status === 'paid' ||
    status === 'confirmed' ||
    status === 'preparing' ||
    status === 'out_for_delivery'
  ) {
    return 'text-green-600'
  }
  return 'text-orange-600'
}

export function getPaymentModeLabel(paymentMode: string | null | undefined): string {
  if (paymentMode === 'razorpay') return 'UPI / Card'
  if (paymentMode === 'cod') return 'UPI (manual verification)'
  return paymentMode || '—'
}

export type OrderStatusIconKind = 'pending' | 'success' | 'cancelled' | 'neutral'

export function getOrderStatusIconKind(status: string): OrderStatusIconKind {
  if (status === 'cancelled' || status === 'payment_failed') return 'cancelled'
  if (
    status === 'paid' ||
    status === 'confirmed' ||
    status === 'completed' ||
    status === 'preparing' ||
    status === 'out_for_delivery'
  ) {
    return 'success'
  }
  if (status === 'pending' || status === 'payment_pending') return 'pending'
  return 'neutral'
}
