import { appConfig, formatReceiptCityPinStateLine, hasAnyShopAddressField } from '@/lib/config'

interface FooterProps {
  className?: string
}

function InstagramColorIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="instagram-footer-gradient" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <path
        fill="url(#instagram-footer-gradient)"
        d="M7 2C4.243 2 2 4.243 2 7v10c0 2.757 2.243 5 5 5h10c2.757 0 5-2.243 5-5V7c0-2.757-2.243-5-5-5H7zm10 2c1.654 0 3 1.346 3 3v10c0 1.654-1.346 3-3 3H7c-1.654 0-3-1.346-3-3V7c0-1.654 1.346-3 3-3h10zm-5 3a5 5 0 100 10 5 5 0 000-10zm0 2a3 3 0 110 6 3 3 0 010-6zm5.5-.75a1.25 1.25 0 11-2.5 0 1.25 1.25 0 012.5 0z"
      />
    </svg>
  )
}

export default function Footer({ className = '' }: FooterProps) {
  const cityPinStateLine = formatReceiptCityPinStateLine()
  const showStoreAddress = hasAnyShopAddressField()
  const instagramId = appConfig.shopInstagramId

  return (
    <footer className={`bg-gray-800 text-white mt-auto ${className}`}>
      <div className="max-w-md lg:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-3">🍬 {appConfig.shopName}</h3>
            <p className="text-xs sm:text-sm lg:text-base text-gray-400 break-words">
              {appConfig.shopDescription}
            </p>
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-semibold mb-2 sm:mb-3">Quick Links</h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-gray-400">
              <li><a href="/" className="hover:text-white transition-colors touch-manipulation">Home</a></li>
              <li><a href="/cart" className="hover:text-white transition-colors touch-manipulation">Cart</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-semibold mb-2 sm:mb-3">Contact</h3>
            <div className="text-xs sm:text-sm lg:text-base text-gray-400 space-y-1">
              {showStoreAddress && (
                <div className="mb-2 space-y-0.5">
                  {appConfig.shopAddressLine1 && (
                    <p className="break-words">{appConfig.shopAddressLine1}</p>
                  )}
                  {appConfig.shopAddressLine2 && (
                    <p className="break-words">{appConfig.shopAddressLine2}</p>
                  )}
                  {cityPinStateLine && <p className="break-words">{cityPinStateLine}</p>}
                </div>
              )}
              <p>
                Phone: <a href={`tel:${appConfig.shopPhoneNumber.replace(/\s+/g, '')}`} className="hover:text-white transition-colors">{appConfig.shopPhoneNumber}</a>
              </p>
              <p>
                Email: <a href={`mailto:${appConfig.shopEmail}`} className="hover:text-white transition-colors">{appConfig.shopEmail}</a>
              </p>
              {instagramId && (
                <p>
                  <a
                    href={`https://instagram.com/${instagramId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                    aria-label={`Instagram ${instagramId}`}
                  >
                    <InstagramColorIcon className="w-4 h-4 shrink-0" />
                    <span>{instagramId}</span>
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-4 sm:mt-6 pt-4 sm:pt-6 text-center text-xs sm:text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} {appConfig.shopName}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

