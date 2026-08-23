'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, ShoppingCart, Search, Menu } from 'lucide-react'
import { appConfig } from '@/lib/config'
import { getAppTheme } from '@/lib/theme'
import axiosInstance from '@/lib/axiosConfig'
import { useCart } from '@/context/cartContext'
import AdminHamburgerMenu from './adminHamburgerMenu'

type StoreConfigResponse = {
  name?: string
  logo_url?: string
}

export default function Header() {
  const pathname = usePathname()
  const { cartItems } = useCart()
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false)
  const [storeConfig, setStoreConfig] = useState<StoreConfigResponse | null>(null)

  // Check if we're on an admin route
  const isAdminRoute = pathname?.startsWith('/admin') || false

  // Handler to close the hamburger menu
  const handleCloseMenu = () => {
    setIsHamburgerOpen(false)
  }

  const isShopActive = pathname === '/'
  const isCartActive = pathname === '/cart'
  const isSearchActive = pathname === '/search'
  const appTheme = getAppTheme()
  const isSweetshopTheme = appConfig.themeKey?.trim().toLowerCase() === 'sweetshop'

  useEffect(() => {
    let cancelled = false
    axiosInstance
      .get<StoreConfigResponse>('/api/config')
      .then((res) => {
        if (!cancelled) setStoreConfig(res.data ?? {})
      })
      .catch(() => {
        if (!cancelled) setStoreConfig(null)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const logoUrl =
    storeConfig?.logo_url && String(storeConfig.logo_url).trim() !== ''
      ? String(storeConfig.logo_url).trim()
      : ''

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-md lg:max-w-7xl mx-auto px-2 sm:px-4 py-2">
          <div className="flex items-center justify-between gap-1 sm:gap-3 flex-nowrap">
            {/* Left: Logo + Brand Title */}
            <div className="flex items-center gap-1 sm:gap-3">
              <Link 
                href={isAdminRoute ? "/admin" : "/"}
                className="touch-manipulation flex-shrink-0"
              >
                <div className="relative w-12 h-12 flex items-center justify-center bg-white rounded p-1.5 box-border">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt={appConfig.shopName ? `${appConfig.shopName} logo` : 'Store logo'}
                      className="logo-img"
                    />
                  ) : (
                    <>
                      <div className="absolute inset-0 rounded-full border-2 border-white" />
                      <div className="absolute inset-0.5 rounded-full border border-dotted border-white" />
                      <div className="absolute inset-1 rounded-full bg-[#FF6B6B] flex items-center justify-center">
                        <span className="logo text-white text-xl font-bold" style={{ fontFamily: 'cursive' }}>
                          S
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </Link>

              {/* Brand Title */}
              <h1
                className={`text-xl lg:text-2xl font-bold leading-tight whitespace-nowrap ${isSweetshopTheme ? '' : 'text-[#C41E3A]'}`}
                style={isSweetshopTheme ? { color: appTheme.primary } : undefined}
              >
                {appConfig.shopName || 'Siva Ganapathy Sweets'}
              </h1>
            </div>

            {/* Right: Navigation Items */}
            <div className="flex items-center gap-0 sm:gap-1 lg:gap-6 flex-shrink-0">
              {/* Search Icon - Hidden on mobile, visible on tablet/desktop (hidden on admin routes for tablet/mobile) */}
              {!isAdminRoute && (
                <Link
                  href="/search"
                  className={`hidden sm:flex items-center justify-center w-9 h-9 lg:w-auto lg:h-auto lg:px-4 lg:py-2 rounded-lg transition-colors flex-shrink-0 ${
                    isSearchActive
                      ? 'text-gray-900 font-semibold bg-gray-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  aria-label="Search Orders"
                >
                  <Search className="w-4 h-4 lg:w-5 lg:h-5" strokeWidth={isSearchActive ? 2.5 : 2} />
                  <span className="hidden lg:inline ml-2 font-medium">Search</span>
                </Link>
              )}

              {/* Desktop Navigation Items - Always show on desktop (lg breakpoint and above) */}
              <div className="hidden lg:flex items-center gap-6">
                <Link
                  href="/"
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    isShopActive
                      ? 'text-gray-900 font-semibold bg-gray-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Home className="w-5 h-5" strokeWidth={isShopActive ? 2.5 : 2} />
                  <span className="font-medium">Shop</span>
                </Link>

                <Link
                  href="/cart"
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors relative ${
                    isCartActive
                      ? 'text-gray-900 font-semibold bg-gray-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <div className="relative">
                    <ShoppingCart className="w-5 h-5" strokeWidth={isCartActive ? 2.5 : 2} />
                    {cartItemCount > 0 && (
                      <span
                        className="absolute -top-2 -right-2 w-5 h-5 bg-[#FF6B6B] text-white rounded-full flex items-center justify-center text-xs font-semibold"
                        style={
                          isSweetshopTheme
                            ? {
                                backgroundColor: '#2E7D32',
                                color: '#FFFFFF',
                                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                                fontSize: '12px',
                                fontWeight: 600,
                              }
                            : undefined
                        }
                      >
                        {cartItemCount}
                      </span>
                    )}
                  </div>
                  <span className="font-medium">Cart</span>
                </Link>
              </div>

              {/* Mobile/Tablet: Hamburger Menu (Admin routes only) OR Cart Icon (Non-admin routes) */}
              {isAdminRoute ? (
                // Hamburger Menu for Admin routes (tablet & mobile only)
                <button
                  onClick={() => setIsHamburgerOpen(true)}
                  className="lg:hidden flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg transition-colors text-gray-600 hover:text-gray-900 hover:bg-gray-50 flex-shrink-0 touch-manipulation"
                  aria-label="Open admin menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              ) : (
                // Cart Icon for Non-admin routes (tablet & mobile)
                <Link
                  href="/cart"
                  className="lg:hidden flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg transition-colors relative text-gray-600 hover:text-gray-900 hover:bg-gray-50 flex-shrink-0"
                  aria-label="Cart"
                >
                  <ShoppingCart className="w-4 h-4" strokeWidth={isCartActive ? 2.5 : 2} />
                  {cartItemCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF6B6B] text-white rounded-full flex items-center justify-center text-[10px] font-semibold"
                      style={
                        isSweetshopTheme
                          ? {
                              backgroundColor: '#2E7D32',
                              color: '#FFFFFF',
                              boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                              fontSize: '12px',
                              fontWeight: 600,
                            }
                          : undefined
                      }
                    >
                      {cartItemCount}
                    </span>
                  )}
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Admin Hamburger Menu Drawer (Tablet & Mobile only) */}
      {isAdminRoute && (
        <AdminHamburgerMenu 
          isOpen={isHamburgerOpen} 
          onClose={handleCloseMenu}
        />
      )}
    </>
  )
}

