import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import Navbar from '../components/Navbar'
import Avatar from '../components/Avatar'
import StarRating from '../components/StarRating'
import { getMediaUrl } from '../utils/media'
import api from '../services/api'
import { getWebsites } from '../services/websiteService'

function LandingPage() {
  const [featured, setFeatured] = useState([])
  const [recent, setRecent] = useState([])
  const [topSellers, setTopSellers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [featuredRes, recentRes, sellersRes] = await Promise.all([
          getWebsites('featured=true&sort=newest'),
          getWebsites('sort=newest'),
          api.get('/sellers/').then((r) => r.data),
        ])

        setFeatured(Array.isArray(featuredRes) ? featuredRes.slice(0, 3) : [])
        setRecent(Array.isArray(recentRes) ? recentRes.slice(0, 6) : [])
        setTopSellers(Array.isArray(sellersRes) ? sellersRes.slice(0, 6) : [])
      } catch (err) {
        console.error('Failed to load landing data:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-950 text-white">
      <Navbar />

      <Hero featured={featured} />

      <ProductPills />

      <HowItWorks />

      <WhatCanYouSell />

      <FeaturedWebsites websites={featured} loading={loading} />

      <TopSellers sellers={topSellers} loading={loading} />

      <WhyWebVault />

      <Testimonials />

      <FinalCTA />

      <Footer />
    </div>
  )
}

/* ═══════════════════════════════════════════ */
/* HERO                                        */
/* ═══════════════════════════════════════════ */

function Hero({ featured }) {
  // Use first 3 featured (or first 3 fallback) for floating preview cards
  const previews = featured.length > 0 ? featured : []

  return (
    <section className="relative overflow-hidden">
      {/* Background glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
      >
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute right-0 top-40 h-[400px] w-[400px] rounded-full bg-purple-600/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-16 sm:pt-24 lg:pb-32">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">

          {/* ─── Left: Text ─── */}
          <div className="text-center lg:text-left">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400" />
              The marketplace for developers
            </div>

            {/* Headline */}
            <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Build.{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Buy.
              </span>{' '}
              Rent.{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Sell.
              </span>
            </h1>

            <p className="mt-4 text-2xl font-semibold text-slate-200 sm:text-3xl">
              The marketplace for websites and digital products
              <br className="hidden sm:block" />
              built by developers.
            </p>

            {/* Subheadline */}
            <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-slate-400 lg:mx-0 lg:text-lg">
              Discover production-ready websites, templates, UI kits and
              developer resources — or turn your own work into income.
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link
                to="/marketplace"
                className="group inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
              >
                Explore Marketplace
                <span className="transition group-hover:translate-x-0.5">→</span>
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900/50 px-7 py-3.5 text-base font-semibold text-slate-200 backdrop-blur transition hover:border-indigo-500 hover:text-white"
              >
                Start Selling
              </Link>
            </div>

            {/* Trust line */}
            <p className="mt-6 text-xs text-slate-500">
              No setup fees · 90% seller payout · Paystack-secured payments
            </p>
          </div>

          {/* ─── Right: Floating Previews ─── */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <FloatingPreviews websites={previews} />
          </div>
        </div>
      </div>
    </section>
  )
}

function FloatingPreviews({ websites }) {
  // If no websites yet, show placeholder gradient cards
  const cards = websites.length > 0
    ? websites
    : [
        { id: 'p1', name: 'SaaS Dashboard', category: 'Finance', buy_price: 2500 },
        { id: 'p2', name: 'Crypto Wallet UI', category: 'Crypto', buy_price: 1800 },
        { id: 'p3', name: 'E-commerce Store', category: 'E-commerce', buy_price: 3200 },
      ]

  return (
    <div className="relative h-[400px] w-full sm:h-[500px]">

      {/* Card 1 — top */}
      <FloatCard
        website={cards[0]}
        className="absolute left-0 top-4 w-[260px] animate-float-slow"
        style={{ animationDelay: '0ms' }}
      />

      {/* Card 2 — middle right */}
      <FloatCard
        website={cards[1]}
        className="absolute right-0 top-32 w-[240px] animate-float-med"
        style={{ animationDelay: '500ms' }}
      />

      {/* Card 3 — bottom */}
      <FloatCard
        website={cards[2]}
        className="absolute bottom-4 left-8 w-[260px] animate-float-fast"
        style={{ animationDelay: '1000ms' }}
      />

      {/* Decorative glow behind cards */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/10 blur-3xl" />
      </div>
    </div>
  )
}

function FloatCard({ website, className = '', style = {} }) {
  const imageUrl = website.image ? getMediaUrl(website.image) : null

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl shadow-black/50 ${className}`}
      style={style}
    >
      {/* Image / placeholder */}
      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-slate-900">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={website.name}
            className="h-full w-full object-cover"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="text-3xl opacity-40">🌐</span>
          </div>
        )}
      </div>

      <div className="p-3">
        <p className="truncate text-sm font-semibold text-white">
          {website.name}
        </p>
        <div className="mt-1 flex items-center justify-between">
          <span className="truncate text-xs text-slate-500">
            {website.category}
          </span>
          {website.buy_price && (
            <span className="text-xs font-medium text-indigo-400">
              ${Number(website.buy_price).toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════ */
/* PRODUCT PILLS                               */
/* ═══════════════════════════════════════════ */

function ProductPills() {
  const items = [
    { icon: '🌐', label: 'Websites' },
    { icon: '💻', label: 'Templates' },
    { icon: '🎨', label: 'UI Kits' },
    { icon: '📚', label: 'Tutorials' },
  ]

  return (
    <section className="border-y border-slate-800 bg-slate-950/50">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xl">{item.icon}</span>
              <span className="text-sm font-medium text-slate-300 sm:text-base">
                {item.label}
              </span>
              {i < items.length - 1 && (
                <span className="ml-3 hidden text-slate-700 sm:inline">·</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════ */
/* HOW IT WORKS                                */
/* ═══════════════════════════════════════════ */

function HowItWorks() {
  const steps = [
    {
      n: '01',
      title: 'Create your product',
      body: 'Upload your website, template, or UI kit with pricing, previews, and details.',
      icon: '✏️',
    },
    {
      n: '02',
      title: 'Publish it',
      body: 'Your listing goes live on the marketplace in seconds — searchable, sortable, discoverable.',
      icon: '🚀',
    },
    {
      n: '03',
      title: 'Customers discover it',
      body: 'Buyers browse, search, and filter to find exactly what they need.',
      icon: '🔍',
    },
    {
      n: '04',
      title: 'Get paid',
      body: 'Payments settle instantly via Paystack. Withdraw to your bank anytime.',
      icon: '💰',
    },
  ]

  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-indigo-400">
            How WebVault Works
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            From creation to payout in 4 steps
          </h2>
          <p className="mt-4 text-slate-400">
            Whether you're selling your first listing or your fiftieth,
            the flow is the same — simple, secure, fast.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.n}
              className="group relative rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-indigo-500/50 hover:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl">{step.icon}</span>
                <span className="text-xs font-bold text-slate-600">
                  {step.n}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════ */
/* WHAT CAN YOU SELL                           */
/* ═══════════════════════════════════════════ */

function WhatCanYouSell() {
  const items = [
    {
      icon: '🌐',
      title: 'Websites',
      body: 'Complete, production-ready web applications you\'ve built and no longer need.',
      examples: ['SaaS products', 'Marketplaces', 'Landing pages'],
      color: 'from-blue-500/20 to-indigo-500/10',
      border: 'border-blue-500/20',
    },
    {
      icon: '🎨',
      title: 'UI Kits',
      body: 'Design systems, component libraries, and Figma files ready for handoff.',
      examples: ['Design systems', 'Figma libraries', 'Icon packs'],
      color: 'from-purple-500/20 to-pink-500/10',
      border: 'border-purple-500/20',
    },
    {
      icon: '💻',
      title: 'Templates',
      body: 'Starter kits, boilerplates, and code scaffolding for popular frameworks.',
      examples: ['Next.js starters', 'Django boilerplates', 'Auth flows'],
      color: 'from-emerald-500/20 to-teal-500/10',
      border: 'border-emerald-500/20',
    },
    {
      icon: '📚',
      title: 'Tutorials & Manuals',
      body: 'Written guides, video courses, and technical documentation.',
      examples: ['Video courses', 'Ebooks', 'Dev guides'],
      color: 'from-amber-500/20 to-orange-500/10',
      border: 'border-amber-500/20',
    },
  ]

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-indigo-400">
            What Can You Sell?
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Turn your skills into products
          </h2>
          <p className="mt-4 text-slate-400">
            If you've built it, you can sell it. WebVault supports every
            kind of digital product developers create.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.title}
              className={`rounded-2xl border bg-gradient-to-br ${item.border} ${item.color} p-6 transition hover:-translate-y-1`}
            >
              <span className="text-3xl">{item.icon}</span>
              <h3 className="mt-4 text-lg font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                {item.body}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {item.examples.map((ex, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-slate-700 bg-slate-950/60 px-2.5 py-0.5 text-[11px] font-medium text-slate-400"
                  >
                    {ex}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════ */
/* FEATURED WEBSITES                           */
/* ═══════════════════════════════════════════ */

function FeaturedWebsites({ websites, loading }) {
  if (loading) {
    return (
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <p className="text-slate-400">Loading featured products...</p>
        </div>
      </section>
    )
  }

  if (websites.length === 0) return null

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-indigo-400">
              Featured
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Fresh from the marketplace
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="text-sm font-medium text-indigo-400 hover:text-indigo-300"
          >
            View all →
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {websites.map((w) => (
            <LandingCard key={w.id} website={w} />
          ))}
        </div>
      </div>
    </section>
  )
}

function LandingCard({ website }) {
  const imageUrl = getMediaUrl(website.image)

  return (
    <Link
      to={`/website/${website.id}`}
      className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition hover:-translate-y-1 hover:border-indigo-500/50"
    >
      <div className="relative aspect-video overflow-hidden bg-slate-800">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={website.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-600">
            No preview
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-medium text-slate-300 backdrop-blur">
          {website.category}
        </span>

        {website.is_featured && (
          <span className="absolute right-3 top-3 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
            Featured
          </span>
        )}
      </div>

      <div className="p-5">
        <h3 className="text-lg font-semibold text-white">
          {website.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-400">
          {website.short_description || website.description}
        </p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-lg font-bold text-indigo-400">
            ${Number(website.buy_price).toLocaleString()}
          </span>
          <span className="text-xs text-slate-500">
            {website.currency || 'USD'}
          </span>
        </div>
      </div>
    </Link>
  )
}

/* ═══════════════════════════════════════════ */
/* TOP SELLERS                                 */
/* ═══════════════════════════════════════════ */

function TopSellers({ sellers, loading }) {
  if (loading || sellers.length === 0) return null

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-indigo-400">
              Top Sellers
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Meet the builders
            </h2>
          </div>
          <Link
            to="/sellers"
            className="text-sm font-medium text-indigo-400 hover:text-indigo-300"
          >
            View all sellers →
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sellers.map((seller) => (
            <Link
              key={seller.username}
              to={`/seller/${seller.username}`}
              className="group flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-indigo-500/50"
            >
              <Avatar username={seller.username} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-white">
                  {seller.username}
                </p>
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
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════ */
/* WHY WEBVAULT                                */
/* ═══════════════════════════════════════════ */

function WhyWebVault() {
  const features = [
    {
      icon: '🔒',
      title: 'Secure payments',
      body: 'Every transaction is protected by Paystack — card, transfer, USSD, and OPay accepted.',
    },
    {
      icon: '💱',
      title: 'Live currency conversion',
      body: 'Prices in USD, charged in NGN at live rates. Buyers always see the exact amount.',
    },
    {
      icon: '⚡',
      title: 'Instant delivery',
      body: 'As soon as payment confirms, buyers get instant access to their purchase.',
    },
    {
      icon: '🎛️',
      title: 'Seller control',
      body: 'Set your own prices, manage listings, track earnings, and withdraw on your schedule.',
    },
    {
      icon: '💳',
      title: 'Flexible purchasing',
      body: 'Buy outright, rent monthly, or pay in installments — the choice is the buyer\'s.',
    },
    {
      icon: '🛡️',
      title: 'Protected handovers',
      body: 'Once a listing is sold, it\'s locked. No accidental edits, no double-selling.',
    },
  ]

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-indigo-400">
            Why WebVault
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Built for developers, secured for everyone
          </h2>
          <p className="mt-4 text-slate-400">
            Every decision we've made is designed to protect sellers,
            buyers, and the value of digital work.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-indigo-500/50 hover:bg-slate-900"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-500/10 text-2xl">
                {feature.icon}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {feature.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════ */
/* TESTIMONIALS                                */
/* ═══════════════════════════════════════════ */

function Testimonials() {
  const quotes = [
    {
      body: "I had three websites sitting on my hard drive doing nothing. Listed them on WebVault — sold two in the first month.",
      author: 'Rory I.',
      role: 'Full-stack developer',
      rating: 5,
    },
    {
      body: "The installment option was a game changer. I finally bought the SaaS product I'd been eyeing without the full upfront cost.",
      author: 'Chioma A.',
      role: 'Product manager',
      rating: 5,
    },
    {
      body: "Payouts land in my bank the same week. No chasing, no delays. This is how a marketplace should work.",
      author: 'Emeka O.',
      role: 'Indie hacker',
      rating: 5,
    },
  ]

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-indigo-400">
            What people say
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Trusted by builders and buyers
          </h2>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {quotes.map((q, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
            >
              <StarRating rating={q.rating} size="md" />
              <p className="mt-4 text-base leading-7 text-slate-300">
                "{q.body}"
              </p>
              <div className="mt-5 flex items-center gap-3 border-t border-slate-800 pt-5">
                <Avatar username={q.author} size="md" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    {q.author}
                  </p>
                  <p className="text-xs text-slate-500">{q.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════ */
/* FINAL CTA                                   */
/* ═══════════════════════════════════════════ */

function FinalCTA() {
  return (
    <section className="relative overflow-hidden border-t border-slate-800 py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-3xl px-6 text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          Your next product could be{' '}
          <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            someone's next project.
          </span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-base text-slate-400 sm:text-lg">
          Join WebVault and start turning your digital work into income —
          or find the perfect asset to launch your next idea.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/register"
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
          >
            Get Started Free
          </Link>
          <Link
            to="/marketplace"
            className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900/50 px-7 py-3.5 text-base font-semibold text-slate-200 backdrop-blur transition hover:border-indigo-500 hover:text-white"
          >
            Browse Products
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════ */
/* FOOTER                                      */
/* ═══════════════════════════════════════════ */

function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <Link to="/" className="text-xl font-bold text-white">
              Web<span className="text-indigo-500">Vault</span>
            </Link>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              The marketplace where developers turn their work into products.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Marketplace</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/marketplace" className="hover:text-white">Browse</Link></li>
              <li><Link to="/sellers" className="hover:text-white">Sellers</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Sellers</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/register" className="hover:text-white">Start Selling</Link></li>
              <li><Link to="/dashboard/earnings" className="hover:text-white">Earnings</Link></li>
              <li><Link to="/dashboard/payouts" className="hover:text-white">Payouts</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Account</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><Link to="/login" className="hover:text-white">Login</Link></li>
              <li><Link to="/register" className="hover:text-white">Sign Up</Link></li>
              <li><Link to="/dashboard/profile" className="hover:text-white">Profile</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} WebVault. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default LandingPage
