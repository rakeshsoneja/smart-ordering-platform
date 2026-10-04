/**
 * Application Configuration
 * Centralized configuration for shop name and other settings
 *
 * Set values in `.env.local` (NEXT_PUBLIC_* variables).
 */

function trimEnv(value: string | undefined): string {
  return (value || '').trim()
}

/** Comma-separated state codes, e.g. `TN` or `TN,KA`. Empty = all states in checkout. */
function parseStateCodes(value: string | undefined): string[] {
  if (!value?.trim()) return []
  return value
    .split(',')
    .map((code) => code.trim().toUpperCase())
    .filter(Boolean)
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  const n = parseInt(String(value ?? '').trim(), 10)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

const DEFAULT_ORDER_CONFIRMATION_MESSAGE =
  'Complete your UPI payment using the QR code shared in WhatsApp, then send your payment confirmation to the WhatsApp number provided.'

/**
 * NEXT_PUBLIC_ORDER_CONFIRMATION_MESSAGE — optional order confirmation info text.
 * Unset → default message. Explicit empty string → hidden on the confirmation page.
 */
function resolveOrderConfirmationMessage(): string {
  const raw = process.env.NEXT_PUBLIC_ORDER_CONFIRMATION_MESSAGE
  if (raw === undefined) {
    return DEFAULT_ORDER_CONFIRMATION_MESSAGE
  }
  return trimEnv(raw)
}

export const appConfig = {
  shopName: process.env.NEXT_PUBLIC_SHOP_NAME || 'Siva Ganapathy Sweets',
  themeKey: process.env.NEXT_PUBLIC_THEME_KEY || 'default',
  shopTagline: process.env.NEXT_PUBLIC_SHOP_TAGLINE || 'Fresh Products',
  shopDescription:
    process.env.NEXT_PUBLIC_SHOP_DESCRIPTION ||
    'Your one-stop destination for delicious sweets and savories.',
  shopPhoneNumber: process.env.NEXT_PUBLIC_SHOP_PHONE_NUMBER || '+91 8667377257',
  shopEmail: process.env.NEXT_PUBLIC_SHOP_EMAIL || 'info@sweetshop.com',
  /** Instagram handle (with or without @). Empty hides the footer Instagram link. */
  shopInstagramId: trimEnv(process.env.NEXT_PUBLIC_SHOP_INSTAGRAM_ID).replace(/^@/, ''),

  shopAddressLine1: trimEnv(process.env.NEXT_PUBLIC_SHOP_ADDRESS_LINE_1),
  shopAddressLine2: trimEnv(process.env.NEXT_PUBLIC_SHOP_ADDRESS_LINE_2),
  shopCity: trimEnv(process.env.NEXT_PUBLIC_SHOP_CITY),
  shopState: trimEnv(process.env.NEXT_PUBLIC_SHOP_STATE),
  shopPincode: trimEnv(process.env.NEXT_PUBLIC_SHOP_PINCODE),

  /** Checkout state dropdown allowlist. Empty = show all Indian states. */
  allowedStateCodes: parseStateCodes(process.env.NEXT_PUBLIC_ALLOWED_STATE_CODES),
  /** Pre-selected state on checkout when valid and in allowlist. */
  defaultStateCode: trimEnv(process.env.NEXT_PUBLIC_DEFAULT_STATE_CODE).toUpperCase(),

  /** Label for delivery/packing line in order summary and receipts. */
  deliveryChargeLabel:
    trimEnv(process.env.NEXT_PUBLIC_DELIVERY_CHARGE_LABEL) || 'Delivery Charge',

  /** Print receipt only: packed items consumption notice (days). */
  receiptConsumptionDays: parsePositiveInt(
    process.env.NEXT_PUBLIC_RECEIPT_CONSUMPTION_DAYS,
    7
  ),

  /** Info message below Status/Payment on order confirmation. Empty hides the block. */
  orderConfirmationMessage: resolveOrderConfirmationMessage(),
}

/** Single line: `City - Pincode, State` (only defined parts included). */
export function formatReceiptCityPinStateLine(): string | null {
  const c = appConfig.shopCity
  const p = appConfig.shopPincode
  const s = appConfig.shopState

  let left = ''
  if (c && p) left = `${c} - ${p}`
  else if (c) left = c
  else if (p) left = p

  if (left && s) return `${left}, ${s}`
  if (left) return left
  if (s) return s
  return null
}

export function hasAnyShopAddressField(): boolean {
  return Boolean(
    appConfig.shopAddressLine1 ||
      appConfig.shopAddressLine2 ||
      appConfig.shopCity ||
      appConfig.shopState ||
      appConfig.shopPincode
  )
}
