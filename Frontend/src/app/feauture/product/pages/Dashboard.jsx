import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import { useProduct } from '../hook/UseProduct.js'

function formatPrice(priceList) {
  const primary = Array.isArray(priceList) ? priceList[0] : null
  if (!primary || primary.price_amount === undefined || primary.price_amount === null) {
    return 'Price unavailable'
  }

  const currency = primary.price_currency || 'INR'
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(Number(primary.price_amount))
  } catch {
    return `${currency} ${primary.price_amount}`
  }
}

function formatDate(isoDate) {
  if (!isoDate) return ''
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function extractFetchError(error) {
  const status = error?.response?.status
  if (status === 401) {
    return 'Please sign in with your seller account to view your products.'
  }
  if (status === 403) {
    return 'Access denied. Only seller accounts can access the Seller Dashboard.'
  }
  return error?.response?.data?.message || 'Unable to load your products. Please try again.'
}

const ProductCard = ({ product }) => {
  const images = Array.isArray(product.images) ? product.images : []
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const activeImage = images[activeImageIdx] || images[0]

  return (
    <article className="bg-[#1c1b1b] border border-zinc-800/90 hover:border-zinc-600/90 rounded-xl overflow-hidden flex flex-col transition-colors duration-200">
      {/* Product Image */}
      <div className="relative aspect-[4/3] bg-[#0e0e0e] overflow-hidden border-b border-zinc-800/70">
        {activeImage?.url ? (
          <img
            src={activeImage.url}
            alt={activeImage.alt || product.title}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-7 h-7"
              aria-hidden="true"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            <span className="text-[11px] font-semibold tracking-[0.1em] uppercase">
              No Image
            </span>
          </div>
        )}

        {images.length > 1 && (
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0e0e0e]/85 border border-zinc-700/80 text-[10px] font-bold tracking-[0.08em] uppercase text-zinc-200">
            {activeImageIdx + 1} / {images.length}
          </div>
        )}

        {/* Quick Thumbnail Switcher when multiple images exist */}
        {images.length > 1 && (
          <div className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 overflow-x-auto">
            {images.map((img, idx) => (
              <button
                key={img._id || img.url || idx}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                aria-label={`View image ${idx + 1} of ${product.title}`}
                className={`w-8 h-8 rounded border overflow-hidden shrink-0 transition-all cursor-pointer ${
                  idx === activeImageIdx
                    ? 'border-[#f5c842] ring-1 ring-[#f5c842]/60'
                    : 'border-zinc-700/80 opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={img.url}
                  alt={img.alt || `${product.title} preview ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-base sm:text-lg font-semibold text-white leading-snug line-clamp-1">
              {product.title}
            </h2>
            <span className="shrink-0 text-sm sm:text-base font-bold text-[#f5c842] tracking-wide">
              {formatPrice(product.price)}
            </span>
          </div>

          <p className="text-sm text-zinc-400 leading-relaxed line-clamp-2">
            {product.description}
          </p>
        </div>

        {/* Metadata Footer */}
        <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500">
          <span>
            {images.length} {images.length === 1 ? 'image' : 'images'}
          </span>
          {product.createdAt && (
            <span>Added {formatDate(product.createdAt)}</span>
          )}
        </div>
      </div>
    </article>
  )
}

const Dashboard = () => {
  const { HandleGetSellerProducts } = useProduct()
  const products = useSelector((state) => state.product.createProduct)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let isActive = true

    const loadProducts = async () => {
      setIsLoading(true)
      setError(null)
      try {
        await HandleGetSellerProducts()
      } catch (err) {
        if (isActive) {
          setError({
            status: err?.response?.status,
            message: extractFetchError(err),
          })
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    loadProducts()

    return () => {
      isActive = false
    }
  }, [HandleGetSellerProducts, reloadTick])

  const productList = useMemo(
    () => (Array.isArray(products) ? products : []),
    [products]
  )

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return productList
    return productList.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    )
  }, [productList, searchQuery])

  return (
    <div className="min-h-screen bg-[#131313] text-[#e5e2e1] font-['Inter',sans-serif] antialiased flex flex-col selection:bg-[#f5c842] selection:text-[#1a1400]">
      {/* Minimal Top Bar */}
      <header className="w-full bg-[#131313]/95 backdrop-blur-sm border-b border-zinc-800/70 sticky top-0 z-40">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-16 h-20 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex flex-col items-start group focus:outline-none"
          >
            <span className="text-2xl sm:text-[28px] font-extrabold tracking-[0.22em] text-white uppercase select-none group-hover:opacity-85 transition-opacity">
              SNITCH
            </span>
            <span className="h-0.5 w-7 bg-[#f5c842] mt-1 rounded-full" />
          </Link>

          <Link
            to="/seller/create-product"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#f5c842] hover:bg-[#ffd24d] active:bg-[#e5b832] text-[#0d0d0d] text-xs font-bold tracking-[0.1em] uppercase transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="M12 5v14" />
            </svg>
            <span>Add Product</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-16 py-10 sm:py-14 lg:py-16 space-y-10 lg:space-y-12">
        {/* Page Header + Search Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#f5c842] mb-2.5">
              Seller Studio
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12]">
              Your Products
            </h1>
            <p className="text-sm sm:text-base text-zinc-400 mt-3 leading-relaxed">
              Manage and review every listing published under your SNITCH catalog.
            </p>
          </div>

          {!isLoading && !error && productList.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full md:w-auto">
              <div className="relative w-full sm:w-72">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search your products..."
                  aria-label="Search your products"
                  className="w-full bg-[#1c1b1b] border border-zinc-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-[#f5c842] hover:border-zinc-700"
                />
              </div>

              <div className="px-4 py-2.5 rounded-lg bg-[#1c1b1b] border border-zinc-800/90 text-xs font-bold tracking-[0.1em] uppercase text-zinc-400 whitespace-nowrap text-center">
                {productList.length} {productList.length === 1 ? 'Product' : 'Products'}
              </div>
            </div>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={`skeleton-${index}`}
                className="bg-[#1c1b1b] border border-zinc-800/90 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#0e0e0e]" />
                <div className="p-6 space-y-4">
                  <div className="flex justify-between gap-4">
                    <div className="h-5 bg-zinc-800 rounded w-2/3" />
                    <div className="h-5 bg-zinc-800 rounded w-16" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-3.5 bg-zinc-800/80 rounded w-full" />
                    <div className="h-3.5 bg-zinc-800/80 rounded w-4/5" />
                  </div>
                  <div className="pt-4 border-t border-zinc-800/80 flex justify-between">
                    <div className="h-3 bg-zinc-800/70 rounded w-16" />
                    <div className="h-3 bg-zinc-800/70 rounded w-24" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div
            role="alert"
            className="bg-[#1c1b1b] border border-red-500/40 rounded-xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          >
            <div className="flex items-start gap-3.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 text-red-400 shrink-0 mt-0.5"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <div className="space-y-1">
                <p className="text-sm sm:text-base font-medium text-red-200">
                  {error.message}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {error.status === 401 ? (
                <Link
                  to="/login"
                  className="px-5 py-2.5 rounded-lg bg-[#f5c842] hover:bg-[#ffd24d] text-[#0d0d0d] text-xs font-bold tracking-[0.1em] uppercase transition-colors"
                >
                  Sign In
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setReloadTick((prev) => prev + 1)}
                  className="px-5 py-2.5 rounded-lg border border-zinc-700 hover:border-[#f5c842] text-xs font-bold tracking-[0.1em] uppercase text-zinc-200 hover:text-[#f5c842] transition-colors cursor-pointer"
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        )}

        {/* Empty State (No products created yet) */}
        {!isLoading && !error && productList.length === 0 && (
          <div className="bg-[#1c1b1b] border border-zinc-800/90 rounded-xl p-12 sm:p-16 text-center flex flex-col items-center justify-center gap-5">
            <div className="w-14 h-14 rounded-full bg-[#0e0e0e] border border-zinc-800 flex items-center justify-center text-zinc-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-6 h-6"
                aria-hidden="true"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>

            <div className="space-y-2 max-w-md">
              <h2 className="text-xl font-semibold text-white">
                No products published yet
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Start building your SNITCH catalog by adding your first product with photos and pricing.
              </p>
            </div>

            <Link
              to="/seller/create-product"
              className="mt-2 inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#f5c842] hover:bg-[#ffd24d] text-[#0d0d0d] text-xs font-bold tracking-[0.1em] uppercase transition-colors"
            >
              Create First Product
            </Link>
          </div>
        )}

        {/* Search No-Match State */}
        {!isLoading && !error && productList.length > 0 && filteredProducts.length === 0 && (
          <div className="bg-[#1c1b1b] border border-zinc-800/90 rounded-xl p-10 text-center space-y-3">
            <p className="text-sm sm:text-base text-zinc-300">
              No products matched &ldquo;{searchQuery.trim()}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-bold tracking-[0.1em] uppercase text-[#f5c842] hover:underline underline-offset-4 cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        )}

        {/* Products Grid */}
        {!isLoading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default Dashboard
