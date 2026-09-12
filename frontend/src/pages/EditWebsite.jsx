import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getMediaUrl } from '../utils/media'

import Navbar from '../components/Navbar'
import { getMyWebsite, updateMyWebsite } from '../services/websiteService'
import { currencyOptions } from '../utils/currencies'

// ─────────────────────────────────────────────
// IMAGE VALIDATION CONSTANTS
// ─────────────────────────────────────────────
const MAX_IMAGE_SIZE_MB = 5
const MAX_IMAGE_SIZE = MAX_IMAGE_SIZE_MB * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']


function EditWebsite() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    category: 'Other',
    short_description: '',
    description: '',
    live_url: '',
    currency: 'USD',
    buy_price: '',
    installment_price: '',
    rental_price: '',
    technology: '',
    features: '',
    status: 'available',
    is_featured: false,
    is_available: true,
  })

  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [imageError, setImageError] = useState('')
  const [currentImage, setCurrentImage] = useState(null)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // ─────────────────────────────────────────────
  // LOAD EXISTING WEBSITE
  // ─────────────────────────────────────────────
  useEffect(() => {
    const loadWebsite = async () => {
      try {
        const data = await getMyWebsite(id)
        setFormData({
          name: data.name || '',
          category: data.category || 'Other',
          short_description: data.short_description || '',
          description: data.description || '',
          live_url: data.live_url || '',
          currency: data.currency || 'USD',
          buy_price: data.buy_price || '',
          installment_price: data.installment_price || '',
          rental_price: data.rental_price || '',
          technology: data.technology || '',
          features: data.features || '',
          status: data.status || 'available',
          is_featured: data.is_featured || false,
          is_available: data.is_available !== undefined ? data.is_available : true,
        })
        if (data.image) {
          setCurrentImage(data.image)
        }
      } catch (err) {
        console.error('Failed to load website:', err)
        if (err.response?.status === 404) {
          setError('Website not found or you do not have permission to edit it.')
        } else {
          setError('Unable to load website details.')
        }
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      loadWebsite()
    }
  }, [id])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  // ─────────────────────────────────────────────
  // IMAGE HANDLING WITH FULL VALIDATION
  // ─────────────────────────────────────────────
  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    setImageError('')

    if (!file) {
      setImage(null)
      setImagePreview(null)
      return
    }

    // ─── Size check ───
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError(
        `Image must be smaller than ${MAX_IMAGE_SIZE_MB}MB. ` +
        `Your file is ${(file.size / (1024 * 1024)).toFixed(2)}MB.`
      )
      e.target.value = ''
      setImage(null)
      setImagePreview(null)
      return
    }

    // ─── Content type check ───
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError('Only JPG, PNG, and WEBP images are allowed.')
      e.target.value = ''
      setImage(null)
      setImagePreview(null)
      return
    }

    // ─── Extension check (defense in depth) ───
    const fileName = file.name.toLowerCase()
    const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) =>
      fileName.endsWith(ext)
    )

    if (!hasValidExtension) {
      setImageError(`File must end with: ${ALLOWED_EXTENSIONS.join(', ')}`)
      e.target.value = ''
      setImage(null)
      setImagePreview(null)
      return
    }

    // ─── All checks passed ───
    setImage(file)

    const reader = new FileReader()
    reader.onloadend = () => setImagePreview(reader.result)
    reader.readAsDataURL(file)
  }

  const clearImage = () => {
    setImage(null)
    setImagePreview(null)
    setImageError('')
  }

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
  }

  // ─────────────────────────────────────────────
  // SUBMIT
  // ─────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (imageError) {
      setError('Please fix the image error before submitting.')
      return
    }

    setSubmitting(true)

    try {
      const data = new FormData()

      data.append('name', formData.name)
      data.append('slug', generateSlug(formData.name))
      data.append('category', formData.category)
      data.append('short_description', formData.short_description)
      data.append('description', formData.description)
      data.append('live_url', formData.live_url)
      data.append('currency', formData.currency)
      data.append('buy_price', formData.buy_price)
      data.append('installment_price', formData.installment_price)
      data.append('rental_price', formData.rental_price)
      data.append('technology', formData.technology)
      data.append('features', formData.features)
      data.append('status', formData.status)
      data.append('is_featured', formData.is_featured)
      data.append('is_available', formData.is_available)

      if (image) {
        data.append('image', image)
      }

      await updateMyWebsite(id, data)

      setSuccess('Website updated successfully!')
      setTimeout(() => {
        navigate('/dashboard/websites')
      }, 1000)
    } catch (err) {
      console.error('Update error:', err)
      const backendError = err.response?.data

      if (backendError) {
        if (typeof backendError === 'object') {
          const messages = []
          for (const [field, errors] of Object.entries(backendError)) {
            const fieldErrors = Array.isArray(errors) ? errors : [errors]
            messages.push(`${field}: ${fieldErrors.join(' ')}`)
          }
          setError(messages.join(' | '))
        } else {
          setError(String(backendError))
        }
      } else {
        setError('Unable to update website.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="flex items-center justify-center py-24">
          <p className="text-slate-400">Loading website details...</p>
        </div>
      </div>
    )
  }

  if (error && !loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8">
            <h1 className="text-2xl font-bold text-white">Oops</h1>
            <p className="mt-3 text-red-400">{error}</p>
            <Link
              to="/dashboard/websites"
              className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500"
            >
              Back to My Websites
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-8">
          <Link
            to="/dashboard/websites"
            className="text-sm text-indigo-400 hover:text-indigo-300"
          >
            ← Back to My Websites
          </Link>
          <h1 className="mt-5 text-3xl font-bold">Edit Website</h1>
          <p className="mt-2 text-slate-400">
            Update your website listing details.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-4">
            <p className="text-sm text-green-400">{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* ---- Basic Information ---- */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold">Basic Information</h2>
            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Website Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                >
                  <option value="Finance">Finance</option>
                  <option value="E-commerce">E-commerce</option>
                  <option value="Crypto">Crypto</option>
                  <option value="Logistics">Logistics</option>
                  <option value="Marketplace">Marketplace</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Short Description
                </label>
                <input
                  type="text"
                  name="short_description"
                  value={formData.short_description}
                  onChange={handleChange}
                  maxLength={300}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Full Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={6}
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </section>

          {/* ---- Website Details ---- */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold">Website Details</h2>
            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Live Website URL
                </label>
                <input
                  type="url"
                  name="live_url"
                  value={formData.live_url}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>

              {/* Preview Image with full validation */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Preview Image
                </label>

                {/* Current image */}
                {currentImage && !imagePreview && (
                  <div className="mb-4 rounded-lg border border-slate-700 bg-slate-950 p-3">
                    <img
                      src={getMediaUrl(currentImage)}
                      alt="Current preview"
                      className="h-48 w-auto object-contain"
                      onError={(e) => (e.target.style.display = 'none')}
                    />
                    <p className="mt-2 text-xs text-slate-500">Current image</p>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="block w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-950 text-sm text-slate-400 file:mr-4 file:border-0 file:bg-indigo-600 file:px-4 file:py-3 file:text-white"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Max {MAX_IMAGE_SIZE_MB}MB · JPG, PNG, or WEBP · Upload a new image to replace the current one.
                </p>

                {/* Inline image error */}
                {imageError && (
                  <div className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3">
                    <p className="text-sm text-red-400">{imageError}</p>
                  </div>
                )}

                {/* New image preview */}
                {imagePreview && !imageError && (
                  <div className="mt-4 flex items-center gap-4 rounded-lg border border-indigo-500/30 bg-indigo-500/5 p-3">
                    <img
                      src={imagePreview}
                      alt="New preview"
                      className="h-20 w-20 rounded-lg object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">
                        {image.name}
                      </p>
                      <p className="mt-1 text-xs text-indigo-400">
                        New image · {(image.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={clearImage}
                      className="rounded-lg border border-red-700/50 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:border-red-500 hover:bg-red-500/10"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Technologies
                </label>
                <input
                  type="text"
                  name="technology"
                  value={formData.technology}
                  onChange={handleChange}
                  placeholder="React, Django, PostgreSQL"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Features
                </label>
                <textarea
                  name="features"
                  value={formData.features}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Authentication, Dashboard, Payments"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </section>

          {/* ---- Pricing ---- */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold">Pricing</h2>
            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Currency
                </label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                >
                  {currencyOptions.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.name} ({currency.symbol})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-5 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Buy Price
                  </label>
                  <input
                    type="number"
                    name="buy_price"
                    value={formData.buy_price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Installment Price
                  </label>
                  <input
                    type="number"
                    name="installment_price"
                    value={formData.installment_price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Rental Price
                  </label>
                  <input
                    type="number"
                    name="rental_price"
                    value={formData.rental_price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ---- Listing Settings ---- */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold">Listing Settings</h2>
            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
                >
                  <option value="available">Available</option>
                  <option value="sold">Sold</option>
                  <option value="rented">Rented</option>
                  <option value="installment">On Installment</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </div>
              <label className="flex items-center gap-3 text-sm text-slate-300">
                <input
                  type="checkbox"
                  name="is_featured"
                  checked={formData.is_featured}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-slate-700 bg-slate-950"
                />
                Feature this website
              </label>
              <label className="flex items-center gap-3 text-sm text-slate-300">
                <input
                  type="checkbox"
                  name="is_available"
                  checked={formData.is_available}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-slate-700 bg-slate-950"
                />
                Available for purchase
              </label>
            </div>
          </section>

          {/* ---- Submit ---- */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              to="/dashboard/websites"
              className="rounded-lg border border-slate-700 px-6 py-3 text-center text-sm font-semibold text-slate-300 transition hover:border-slate-600 hover:text-white"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting || !!imageError}
              className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Updating...' : 'Update Website'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default EditWebsite