/** Customer/admin display labels for order.payment_mode (DB values unchanged). */
export function getPaymentModeLabel(paymentMode: string | null | undefined): string {
  if (paymentMode === 'razorpay') return 'UPI / Card'
  if (paymentMode === 'cod') return 'UPI (manual verification)'
  return paymentMode || '—'
}
