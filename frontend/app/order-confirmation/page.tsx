'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Info } from 'lucide-react'
import axiosInstance from '@/lib/axiosConfig'
import { appConfig } from '@/lib/config'
import { getAppTheme } from '@/lib/theme'
import ReceiptDeliveryAddressBlock from '@/components/ReceiptDeliveryAddressBlock'
import { resolveDisplayState } from '@/lib/deliveryAddressFormat'
import { getPaymentModeLabel } from '@/lib/paymentLabels'
import {
  getConfirmationStatusTextClass,
  getCustomerOrderStatusLabel,
} from '@/constants/orderStatuses'

/** Display-only labels for this page (does not change stored status values). */
function getOrderConfirmationDisplayStatus(status: string): string {
  if (status === 'payment_pending') return 'Payment Pending'
  return getCustomerOrderStatusLabel(status)
}

function getOrderConfirmationDisplayPayment(paymentMode: string | undefined): string {
  if (paymentMode === 'cod') return 'UPI'
  if (paymentMode === 'razorpay') return 'UPI / Card'
  return paymentMode || '—'
}


function OrderConfirmationContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const orderId = searchParams.get('orderId')
  const status = searchParams.get('status')
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const themeKey = appConfig.themeKey?.trim().toLowerCase()
  const isSweetshopTheme = themeKey === 'sweetshop'
  const theme = getAppTheme()

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) {
        setLoading(false)
        return
      }

      try {
        const response = await axiosInstance.get(`/api/orders/${orderId}`)
        if (response.data.success) {
          setOrder(response.data.order)
        }
      } catch (error) {
        console.error('Error fetching order:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchOrder()
  }, [orderId])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading order details...</p>
      </div>
    )
  }

  if (!order) {
    return (
      <div
        className="min-h-screen bg-[#FFF7F3] flex items-center justify-center pt-14 pb-16 lg:pb-0"
        style={isSweetshopTheme ? { backgroundColor: theme.softBackground } : undefined}
      >
        <div className="container mx-auto px-4 py-8 text-center max-w-md">
          <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4">Order Not Found</h1>
            <p className="text-gray-600 mb-6">
              {orderId 
                ? `Unable to load order #${orderId}. Please try again or contact support.`
                : 'No order ID provided. Please check your order confirmation link.'}
            </p>
            <button
              onClick={() => router.push('/')}
              className="text-white px-6 py-3 rounded-full transition-all font-semibold"
              style={{
                background: isSweetshopTheme
                  ? `linear-gradient(to right, ${theme.gradientFrom}, ${theme.gradientTo})`
                  : 'linear-gradient(to right, #FF6A3D, #FF3D68)',
              }}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    )
  }

  const cartItems = typeof order.cartItems === 'string' 
    ? JSON.parse(order.cartItems) 
    : order.cartItems

  const isPaid = order.status === 'paid' || order.status === 'confirmed' || status === 'paid' || status === 'cod'
  
  // Get amounts from order (includes delivery charge if available)
  const itemTotal = order.itemTotal != null ? parseFloat(order.itemTotal) : cartItems.reduce((sum: number, item: any) => {
    const price = Number(item?.price) || 0
    const quantity = Number(item?.quantity) || 0
    return sum + (price * quantity)
  }, 0)
  const deliveryCharge = order.deliveryCharge != null ? parseFloat(order.deliveryCharge) : 0
  const totalAmount = order.amount != null ? parseFloat(order.amount) : (itemTotal + deliveryCharge)
  
  const displayState = resolveDisplayState(order.stateName, order.deliveryAddress, order.state)

  const paymentModeText = getPaymentModeLabel(order.paymentMode)
  const statusText = getOrderConfirmationDisplayStatus(order.status)
  const statusColorClass = getConfirmationStatusTextClass(order.status)
  const showSmsNotice = false

  return (
    <div
      className="min-h-screen bg-[#FFF7F3]"
      style={isSweetshopTheme ? { backgroundColor: theme.softBackground } : undefined}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-3xl">
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 md:p-8">
          {/* Line 1: Order Number */}
          <div className="mb-3 sm:mb-4">
            <p className="text-base sm:text-lg text-gray-800">
              <span className="font-semibold">Order Number:</span> <span className="font-bold">#{order.id}</span>
            </p>
          </div>

          {/* Line 2: Status and Payment */}
          <div className="mb-3 sm:mb-4 flex flex-col sm:flex-row sm:gap-6 gap-2">
            <p className="text-base sm:text-lg text-gray-800">
              <span className="font-semibold">Status:</span>{' '}
              <span className={`font-bold ${statusColorClass}`}>{statusText}</span>
            </p>
            <p className="text-base sm:text-lg text-gray-800">
              <span className="font-semibold">Payment:</span> <span className="font-bold">{paymentModeText}</span>
            </p>
          </div>

          {appConfig.orderConfirmationMessage ? (
            <div className="mb-4 sm:mb-5 flex gap-2.5 sm:gap-3 items-start">
              <span
                className="flex-shrink-0 flex h-5 w-5 sm:h-[22px] sm:w-[22px] items-center justify-center rounded-full mt-0.5"
                style={{ backgroundColor: theme.primary }}
                aria-hidden
              >
                <Info className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-white" strokeWidth={2.5} />
              </span>
              <p className="text-sm sm:text-base text-gray-800 italic leading-relaxed min-w-0">
                {appConfig.orderConfirmationMessage}
              </p>
            </div>
          ) : null}

          {/* Order Summary */}
          <div className="mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-gray-300">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm sm:text-base">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Item Total:</span>
                <span className="font-semibold text-gray-800">₹{itemTotal.toFixed(2)}</span>
              </div>
              {deliveryCharge > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">{appConfig.deliveryChargeLabel}:</span>
                  <span className="font-semibold text-gray-800">₹{deliveryCharge.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                <span className="text-lg sm:text-xl font-bold text-gray-800">Total:</span>
                <span
                  className="text-lg sm:text-xl font-bold text-[#FF6A3D]"
                  style={isSweetshopTheme ? { color: theme.primary } : undefined}
                >
                  ₹{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Details — receipt-style block */}
          <div className="mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Delivery Details</h2>
            <ReceiptDeliveryAddressBlock
              customerName={order.customerName}
              customerPhone={order.customerPhone}
              rawDeliveryAddress={order.deliveryAddress ?? ''}
              stateDisplay={displayState}
              className="text-gray-800"
            />
          </div>

          {/* SMS Notification */}
          {showSmsNotice && isPaid && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-blue-50 rounded-lg">
              <p className="text-xs sm:text-sm text-blue-800">
                📱 An SMS confirmation has been sent to {order.customerPhone}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <button
              onClick={() => router.push('/')}
              className="flex-1 text-white py-3 sm:py-3.5 rounded-full font-semibold active:scale-95 transition-all touch-manipulation text-base sm:text-lg shadow-lg"
              style={{
                background: isSweetshopTheme
                  ? `linear-gradient(to right, ${theme.gradientFrom}, ${theme.gradientTo})`
                  : 'linear-gradient(to right, #FF6A3D, #FF3D68)',
              }}
            >
              Continue Shopping
            </button>
            {!isPaid && order.paymentMode === 'razorpay' && (
              <button
                onClick={() => router.push('/checkout')}
                className="flex-1 bg-gray-600 text-white py-3 sm:py-3.5 rounded-lg font-semibold hover:bg-gray-700 active:bg-gray-800 transition-all touch-manipulation text-base sm:text-lg"
              >
                Retry Payment
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading order details...</p>
      </div>
    }>
      <OrderConfirmationContent />
    </Suspense>
  )
}
