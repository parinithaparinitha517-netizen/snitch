import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useProduct } from '../hook/UseProduct.js'

const MAX_IMAGES = 7
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const CURRENCIES = [
  { code: 'INR', label: 'INR (₹)' },
  { code: 'USD', label: 'USD ($)' },
  { code: 'EUR', label: 'EUR (€)' },
  { code: 'GBP', label: 'GBP (£)' },
]

function extractErrorMessage(error) {
  const validationErrors = error?.response?.data?.errors
  if (Array.isArray(validationErrors) && validationErrors.length > 0) {
    const messages = validationErrors
      .map((item) => item?.msg || item)
      .filter((msg) => typeof msg === 'string')
    if (messages.length > 0) {
      return messages.join(', ')
    }
  }
  return error?.response?.data?.message || 'Unable to publish product. Please try again.'
}

const CreateProduct = () => {
  const { HandleCreateProduct } = useProduct()
  const fileInputRef = useRef(null)
  const previewsRef = useRef([])

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priceAmount: '',
    priceCurrency: 'INR',
  })
  const [images, setImages] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    previewsRef.current = images
  }, [images])

  useEffect(() => {
    return () => {
      previewsRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl))
    }
  }, [])

  const handleFieldChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (feedback?.type === 'error') {
      setFeedback(null)
    }
  }

  const addImages = (fileList) => {
    const incoming = Array.from(fileList || [])
    if (incoming.length === 0) return

    const validFiles = []
    let skippedReason = null

    for (const file of incoming) {
      if (!file.type.startsWith('image/')) {
        skippedReason = 'Only image files (PNG, JPG, WEBP) are supported.'
        continue
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        skippedReason = 'Each image must be 5 MB or smaller.'
        continue
      }
      validFiles.push(file)
    }

    setImages((prev) => {
      const remaining = MAX_IMAGES - prev.length
      if (remaining <= 0) {
        setFeedback({
          type: 'error',
          message: `You can upload a maximum of ${MAX_IMAGES} images per product.`,
        })
        return prev
      }

      if (validFiles.length > remaining) {
        skippedReason = `Only ${MAX_IMAGES} images are allowed. Extra files were skipped.`
      }

      const nextItems = validFiles.slice(0, remaining).map((file) => ({
        id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      }))

      if (skippedReason) {
        setFeedback({ type: 'error', message: skippedReason })
      } else {
        setFeedback(null)
      }

      return [...prev, ...nextItems]
    })
  }

  const handleRemoveImage = (id) => {
    setImages((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target) {
        URL.revokeObjectURL(target.previewUrl)
      }
      return prev.filter((item) => item.id !== id)
    })
    setFeedback(null)
  }

  const handleReset = () => {
    images.forEach((item) => URL.revokeObjectURL(item.previewUrl))
    setFormData({
      title: '',
      description: '',
      priceAmount: '',
      priceCurrency: 'INR',
    })
    setImages([])
    setFeedback(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const title = formData.title.trim()
    const description = formData.description.trim()
    const parsedPrice = Number(formData.priceAmount)

    if (!title || !description || formData.priceAmount === '' || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setFeedback({
        type: 'error',
        message: 'Please complete title, description, and a valid price amount before publishing.',
      })
      return
    }

    const payload = new FormData()
    payload.append('title', title)
    payload.append('description', description)
    payload.append('price_amount', String(parsedPrice))
    payload.append('price_currency', formData.priceCurrency)
    images.forEach((item) => {
      payload.append('images', item.file)
    })

    setIsSubmitting(true)
    setFeedback(null)

    try {
      await HandleCreateProduct(payload)
      handleReset()
      setFeedback({
        type: 'success',
        message: `"${title}" has been published to the SNITCH catalog.`,
      })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: extractErrorMessage(error),
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDropZoneKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      fileInputRef.current?.click()
    }
  }

  return (
    <div className="min-h-screen bg-[#131313] text-[#e5e2e1] font-['Inter',sans-serif] antialiased flex flex-col selection:bg-[#f5c842] selection:text-[#1a1400]">
      {/* Minimal Top Bar */}
      <header className="w-full bg-[#131313]/95 backdrop-blur-sm border-b border-zinc-800/70 sticky top-0 z-40">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-16 h-20 flex items-center justify-between">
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
            to="/seller/dashboard"
            className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-zinc-400 hover:text-[#f5c842] transition-colors py-2 px-3 rounded-lg"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
            <span>Back</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-16 py-10 sm:py-14 lg:py-16">
        {/* Page Header */}
        <div className="mb-8 sm:mb-10 lg:mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12]">
            Add New Product
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 mt-3 leading-relaxed">
            Create a new garment listing for the SNITCH catalog.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-8 lg:space-y-10">
          {/* Horizontal Two-Column Flow on Wide Desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Product Details Card (Left Column on Desktop) */}
            <section className="lg:col-span-7 bg-[#1c1b1b] border border-zinc-800/90 rounded-xl p-6 sm:p-8 lg:p-10 space-y-7">
              {/* Title */}
              <div className="space-y-2.5">
                <label
                  htmlFor="title"
                  className="block text-xs font-bold tracking-[0.1em] uppercase text-zinc-400"
                >
                  Product Title
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  value={formData.title}
                  onChange={handleFieldChange}
                  placeholder="e.g., Heavyweight Boxy Tee — Obsidian"
                  className="w-full bg-[#0e0e0e] border border-zinc-800 rounded-lg px-4 py-3.5 text-sm sm:text-base text-white placeholder-zinc-600 outline-none transition-colors duration-200 focus:border-[#f5c842] hover:border-zinc-700"
                />
              </div>

              {/* Description */}
              <div className="space-y-2.5">
                <label
                  htmlFor="description"
                  className="block text-xs font-bold tracking-[0.1em] uppercase text-zinc-400"
                >
                  Product Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={6}
                  required
                  value={formData.description}
                  onChange={handleFieldChange}
                  placeholder="Describe fabric weight, fit, construction details, and care instructions..."
                  className="w-full bg-[#0e0e0e] border border-zinc-800 rounded-lg px-4 py-3.5 text-sm sm:text-base text-white placeholder-zinc-600 outline-none transition-colors duration-200 focus:border-[#f5c842] hover:border-zinc-700 resize-y leading-relaxed"
                />
              </div>

              {/* Pricing Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-1">
                <div className="sm:col-span-2 space-y-2.5">
                  <label
                    htmlFor="priceAmount"
                    className="block text-xs font-bold tracking-[0.1em] uppercase text-zinc-400"
                  >
                    Price Amount
                  </label>
                  <input
                    id="priceAmount"
                    name="priceAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={formData.priceAmount}
                    onChange={handleFieldChange}
                    placeholder="0.00"
                    className="w-full bg-[#0e0e0e] border border-zinc-800 rounded-lg px-4 py-3.5 text-sm sm:text-base text-white placeholder-zinc-600 outline-none transition-colors duration-200 focus:border-[#f5c842] hover:border-zinc-700"
                  />
                </div>

                <div className="space-y-2.5">
                  <label
                    htmlFor="priceCurrency"
                    className="block text-xs font-bold tracking-[0.1em] uppercase text-zinc-400"
                  >
                    Currency
                  </label>
                  <select
                    id="priceCurrency"
                    name="priceCurrency"
                    value={formData.priceCurrency}
                    onChange={handleFieldChange}
                    className="w-full bg-[#0e0e0e] border border-zinc-800 rounded-lg px-4 py-3.5 text-sm sm:text-base text-white outline-none transition-colors duration-200 focus:border-[#f5c842] hover:border-zinc-700 cursor-pointer"
                  >
                    {CURRENCIES.map((currency) => (
                      <option key={currency.code} value={currency.code} className="bg-[#161616]">
                        {currency.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Product Images Card (Right Column on Desktop) */}
            <section className="lg:col-span-5 bg-[#1c1b1b] border border-zinc-800/90 rounded-xl p-6 sm:p-8 lg:p-9 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="images"
                  className="block text-xs font-bold tracking-[0.1em] uppercase text-zinc-400"
                >
                  Product Images
                </label>
                <span
                  className={`text-xs font-bold tracking-[0.1em] uppercase transition-colors ${
                    images.length > 0 ? 'text-[#f5c842]' : 'text-zinc-500'
                  }`}
                >
                  {images.length} / {MAX_IMAGES} images
                </span>
              </div>

              {/* Drag & Drop / Click Upload Zone */}
              <div
                role="button"
                tabIndex={0}
                aria-label="Upload product images"
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={handleDropZoneKeyDown}
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                  addImages(e.dataTransfer.files)
                }}
                className={`border border-dashed rounded-xl p-7 sm:p-8 text-center cursor-pointer transition-colors duration-200 bg-[#0e0e0e]/60 focus:outline-none focus:border-[#f5c842] ${
                  isDragging
                    ? 'border-[#f5c842] bg-[#f5c842]/5'
                    : 'border-zinc-700/80 hover:border-[#f5c842]/80'
                }`}
              >
                <input
                  ref={fileInputRef}
                  id="images"
                  name="images"
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    addImages(e.target.files)
                    e.target.value = ''
                  }}
                />

                <div className="flex flex-col items-center justify-center gap-3.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-8 h-8 text-zinc-400"
                    aria-hidden="true"
                  >
                    <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
                    <path d="M12 12v9" />
                    <path d="m16 16-4-4-4 4" />
                  </svg>

                  <div className="space-y-1.5">
                    <p className="text-sm sm:text-base text-zinc-200">
                      Drop images here or{' '}
                      <span className="text-[#f5c842] underline underline-offset-4">
                        browse
                      </span>
                    </p>
                    <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-zinc-500">
                      PNG, JPG, WEBP — UP TO {MAX_IMAGES} IMAGES (MAX 5 MB EACH)
                    </p>
                  </div>
                </div>
              </div>

              {/* 7-Slot Thumbnail Preview Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {Array.from({ length: MAX_IMAGES }).map((_, index) => {
                  const item = images[index]
                  return (
                    <div
                      key={item ? item.id : `empty-slot-${index}`}
                      className="relative aspect-square rounded-lg border border-zinc-800 bg-[#0e0e0e] overflow-hidden flex items-center justify-center group"
                    >
                      {item ? (
                        <>
                          <img
                            src={item.previewUrl}
                            alt={item.file.name}
                            className="w-full h-full object-cover"
                          />
                          {index === 0 && (
                            <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#0e0e0e]/85 border border-zinc-700/80 text-[9px] font-bold tracking-[0.08em] uppercase text-[#f5c842]">
                              Cover
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleRemoveImage(item.id)
                            }}
                            aria-label={`Remove ${item.file.name}`}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#0e0e0e]/90 border border-zinc-700 text-zinc-200 hover:text-[#f5c842] hover:border-[#f5c842] flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            >
                              <path d="M18 6 6 18" />
                              <path d="m6 6 12 12" />
                            </svg>
                          </button>
                        </>
                      ) : (
                        <span className="text-xs font-bold tracking-[0.1em] text-zinc-700 select-none">
                          {index + 1}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          </div>

          {/* Feedback Banner */}
          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`rounded-lg border p-4 flex items-center gap-3 bg-[#1c1b1b] ${
                feedback.type === 'error'
                  ? 'border-red-500/40 text-red-300'
                  : 'border-[#f5c842]/40 text-zinc-100'
              }`}
            >
              <span
                className={`shrink-0 ${
                  feedback.type === 'error' ? 'text-red-400' : 'text-[#f5c842]'
                }`}
              >
                {feedback.type === 'error' ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                )}
              </span>
              <p className="text-sm leading-relaxed">{feedback.message}</p>
            </div>
          )}

          {/* Footer Action Bar */}
          <div className="pt-6 border-t border-zinc-800/80 flex flex-col-reverse sm:flex-row items-center justify-end gap-4">
            <button
              type="button"
              onClick={handleReset}
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-3.5 rounded-lg text-xs font-bold tracking-[0.1em] uppercase text-zinc-400 hover:text-white hover:bg-[#1c1b1b] disabled:opacity-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-[#f5c842] hover:bg-[#ffd24d] active:bg-[#e5b832] disabled:opacity-60 disabled:cursor-not-allowed text-[#0d0d0d] text-xs font-bold tracking-[0.1em] uppercase transition-colors cursor-pointer"
            >
              {isSubmitting ? 'Publishing...' : 'Publish Product'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default CreateProduct
