import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { 
  Search, 
  SlidersHorizontal, 
  BadgeCheck, 
  ArrowRight,
  SearchX 
} from 'lucide-react' // Importing SVG icons

import Navbar from '../components/Navbar'
import WebsiteCard from '../components/WebsiteCard'
import CategoryFilter from '../components/CategoryFilter'
import Avatar from '../components/Avatar'
import StarRating from '../components/StarRating'
import { getWebsites, getMarketplaceMeta } from '../services/websiteService'
import api from '../services/api'

function Home() {
  // Data
  const [websites, setWebsites] = useState([])
  const [topSellers, setTopSellers] = useState([])
  const [meta, setMeta] = useState({
    categories: [],
    technologies: [],
    price_range: { min: 0, max: 10000 },
  })

  // UI state
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [technology, setTechnology] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const [sort, setSort] = useState('newest')
  const [showFilters, setShowFilters] = useState(false)

  // ─────────────────────────────────────────────
  // Load marketplace metadata + top sellers
  // ─────────────────────────────────────────────
  useEffect(() => {
    const loadMeta = async () => {
      try {
        const data = await getMarketplaceMeta()
        setMeta(data)
      } catch (err) {
        console.error('Failed to load metadata:', err)
      }
    }

    const loadTopSellers = async () => {
      try {
        const res = await api.get('/sellers/')
        setTopSellers(res.data.slice(0, 6))
      } catch (err) {
        console.error('Failed to load top sellers:', err)
      }
    }

    loadMeta()
    loadTopSellers()
  }, [])

  // Debounce the search input
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(handler)
  }, [search])

  // Fetch websites whenever filters change
  const fetchWebsites = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams()
      if (debouncedSearch) params.append('search', debouncedSearch)
      if (category && category !== 'All') params.append('category', category)
      if (technology) params.append('technology', technology)
      if (minPrice) params.append('min_price', minPrice)
      if (maxPrice) params.append('max_price', maxPrice)
      if (featuredOnly) params.append('featured', 'true')
      if (sort) params.append('sort', sort)

      const data = await getWebsites(params.toString())
      setWebsites(data)
    } catch (err) {
      console.error('Failed to load websites:', err)
      setError('Unable to load websites. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, category, technology, minPrice, maxPrice, featuredOnly, sort])

  useEffect(() => {
    fetchWebsites()
  }, [fetchWebsites])

  const clearAll = () => {
    setSearch('')
    setCategory('All')
    setTechnology('')
    setMinPrice('')
    setMaxPrice('')
    setFeaturedOnly(false)
    setSort('newest')
  }

  const hasActiveFilters =
    search || category !== 'All' || technology || minPrice || maxPrice || featuredOnly

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-10">

        {/* Hero */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Discover digital assets
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-400">
            Browse, rent, or buy fully-built websites from sellers around the world.
          </p>
        </div>

        {/* Search + Filters toggle */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            {/* Replaced 🔍 with Search SVG */}
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search websites by name, description, or technology..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-3 pl-11 pr-4 text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-medium transition ${
              showFilters
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-indigo-500 hover:text-white'
            }`}
          >
            {/* Replaced ⚙️ with SlidersHorizontal SVG */}
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {hasActiveFilters && (
              <span className="ml-1 flex h-2 w-2 rounded-full bg-white"></span>
            )}
          </button>
        </div>

        {/* Category pills */}
        <div className="mb-6">
          <CategoryFilter
            value={category}
            onChange={setCategory}
            categories={meta.categories}
          />
        </div>

        {/* Advanced filters */}
        {showFilters && (
          <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Price Range (USD)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder={meta.price_range.min}
                    min="0"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                  <span className="text-slate-500">—</span>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder={meta.price_range.max}
                    min="0"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Technology
                </label>
                <select
                  value={technology}
                  onChange={(e) => setTechnology(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                >
                  <option value="">Any technology</option>
                  {meta.technologies.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Sort By
                </label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="price_low">Price (low → high)</option>
                  <option value="price_high">Price (high → low)</option>
                  <option value="name_asc">Name (A → Z)</option>
                  <option value="name_desc">Name (Z → A)</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center gap-3 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={featuredOnly}
                    onChange={(e) => setFeaturedOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-950"
                  />
                  Show only featured websites
                </label>
              </div>

              <div className="flex justify-end md:col-span-1">
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={!hasActiveFilters}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Results count */}
        {!loading && !error && (
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-slate-400">
              {websites.length === 0
                ? 'No websites found'
                : `${websites.length} website${websites.length === 1 ? '' : 's'} found`}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="text-sm text-indigo-400 transition hover:text-indigo-300"
              >
                Reset filters
              </button>
            )}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-24">
            <p className="text-slate-400">Loading websites...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && websites.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
              {/* Replaced 🔍 with SearchX SVG */}
              <SearchX className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-semibold">No websites found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              Try adjusting your filters or search query.
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearAll}
                className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Results grid */}
        {!loading && !error && websites.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {websites.map((website) => (
              <WebsiteCard key={website.id} website={website} />
            ))}
          </div>
        )}

        {/* ───────────────────────────────────────────── */}
        {/* TOP SELLERS                                    */}
        {/* ───────────────────────────────────────────── */}
        {topSellers.length > 0 && (
          <section className="mt-16">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Top Sellers</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Trusted sellers with the highest ratings
                </p>
              </div>
              <Link
                to="/sellers"
                className="group flex items-center gap-1 text-sm font-medium text-indigo-400 hover:text-indigo-300"
              >
                View all
                {/* Replaced → with ArrowRight SVG */}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {topSellers.map((seller) => (
                <Link
                  key={seller.username}
                  to={`/seller/${seller.username}`}
                  className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-indigo-500/50"
                >
                  <Avatar username={seller.username} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-semibold text-white">
                        {seller.username}
                      </p>
                      {seller.is_staff && (
                        <span className="shrink-0 rounded-full bg-yellow-500/10 px-2 py-0.5 text-yellow-400">
                          {/* Replaced ✓ with BadgeCheck SVG */}
                          <BadgeCheck className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      {seller.review_count > 0 ? (
                        <>
                          <StarRating rating={seller.average_rating} size="sm" />
                          <span className="text-xs text-slate-500">
                            ({seller.review_count})
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-slate-500">New seller</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {seller.listing_count}{' '}
                      {seller.listing_count === 1 ? 'listing' : 'listings'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

      </main>
    </div>
  )
}

export default Home
