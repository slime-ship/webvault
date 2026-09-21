import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import Navbar from '../components/Navbar'
import Avatar from '../components/Avatar'
import StarRating from '../components/StarRating'
import { getMediaUrl } from '../utils/media'
import api from '../services/api'
import { getWebsites } from '../services/websiteService'

/* ═══════════════════════════════════════════════════════════════ */
/* SVG ICONS                                                       */
/* ═══════════════════════════════════════════════════════════════ */

const Icon = ({ children, size = 24, className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
)

const GlobeIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18z" />
  </Icon>
)

const CodeIcon = (p) => (
  <Icon {...p}>
    <path d="m8 6-6 6 6 6" />
    <path d="m16 6 6 6-6 6" />
  </Icon>
)

const PaletteIcon = (p) => (
  <Icon {...p}>
    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
    <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
    <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
  </Icon>
)

const BookIcon = (p) => (
  <Icon {...p}>
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
  </Icon>
)

const PencilIcon = (p) => (
  <Icon {...p}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </Icon>
)

const RocketIcon = (p) => (
  <Icon {...p}>
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
  </Icon>
)

const SearchIcon = (p) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </Icon>
)

const WalletIcon = (p) => (
  <Icon {...p}>
    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
    <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
  </Icon>
)

const ShieldIcon = (p) => (
  <Icon {...p}>
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
  </Icon>
)

const ShieldCheckIcon = (p) => (
  <Icon {...p}>
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    <path d="m9 12 2 2 4-4" />
  </Icon>
)

const ExchangeIcon = (p) => (
  <Icon {...p}>
    <path d="M8 3 4 7l4 4" />
    <path d="M4 7h16" />
    <path d="m16 21 4-4-4-4" />
    <path d="M20 17H4" />
  </Icon>
)

const BoltIcon = (p) => (
  <Icon {...p}>
    <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
  </Icon>
)

const SlidersIcon = (p) => (
  <Icon {...p}>
    <line x1="4" x2="4" y1="21" y2="14" />
    <line x1="4" x2="4" y1="10" y2="3" />
    <line x1="12" x2="12" y1="21" y2="12" />
    <line x1="12" x2="12" y1="8" y2="3" />
    <line x1="20" x2="20" y1="21" y2="16" />
    <line x1="20" x2="20" y1="12" y2="3" />
    <line x1="2" x2="6" y1="14" y2="14" />
    <line x1="10" x2="14" y1="8" y2="8" />
    <line x1="18" x2="22" y1="16" y2="16" />
  </Icon>
)

const CreditCardIcon = (p) => (
  <Icon {...p}>
    <rect width="20" height="14" x="2" y="5" rx="2" />
    <line x1="2" x2="22" y1="10" y2="10" />
  </Icon>
)

const ArrowRightIcon = (p) => (
  <Icon {...p}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </Icon>
)

const CheckIcon = (p) => (
  <Icon {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
)

const LockIcon = (p) => (
  <Icon {...p}>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </Icon>
)

const UsersIcon = (p) => (
  <Icon {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </Icon>
)

const TrendingIcon = (p) => (
  <Icon {...p}>
    <path d="m22 7-8.5 8.5-5-5L2 17" />
    <path d="M16 7h6v6" />
  </Icon>
)

const BankIcon = (p) => (
  <Icon {...p}>
    <path d="M3 21h18" />
    <path d="M5 21V8l7-5 7 5v13" />
    <path d="M9 21v-6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6" />
  </Icon>
)

const RefreshIcon = (p) => (
  <Icon {...p}>
    <path d="M21 12a9 9 0 0 1-9 9 9 9 0 0 1-6.36-2.64L3 16" />
    <path d="M3 12a9 9 0 0 1 9-9 9 9 0 0 1 6.36 2.64L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M3 21v-5h5" />
  </Icon>
)

const ChartIcon = (p) => (
  <Icon {...p}>
    <path d="M3 3v18h18" />
    <path d="m19 9-5 5-4-4-3 3" />
  </Icon>
)

const SparkleIcon = (p) => (
  <Icon {...p}>
    <path d="M12 3v4" />
    <path d="M12 17v4" />
    <path d="m5.5 5.5 2.8 2.8" />
    <path d="m15.7 15.7 2.8 2.8" />
    <path d="M3 12h4" />
    <path d="M17 12h4" />
    <path d="m5.5 18.5 2.8-2.8" />
    <path d="m15.7 8.3 2.8-2.8" />
  </Icon>
)

const LayersIcon = (p) => (
  <Icon {...p}>
    <path d="m12.83 2.18 8.5 4.25a1 1 0 0 1 0 1.79l-8.5 4.25a2 2 0 0 1-1.66 0L2.67 8.22a1 1 0 0 1 0-1.79l8.5-4.25a2 2 0 0 1 1.66 0Z" />
    <path d="m2.67 12.72 8.5 4.25a2 2 0 0 0 1.66 0l8.5-4.25" />
    <path d="m2.67 17.22 8.5 4.25a2 2 0 0 0 1.66 0l8.5-4.25" />
  </Icon>
)

const DownloadIcon = (p) => (
  <Icon {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </Icon>
)

const UploadIcon = (p) => (
  <Icon {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" x2="12" y1="3" y2="15" />
  </Icon>
)

const MessageIcon = (p) => (
  <Icon {...p}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </Icon>
)

const StarIcon = (p) => (
  <Icon {...p}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </Icon>
)

const ClockIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </Icon>
)


/* ═══════════════════════════════════════════════════════════════ */
/* MAIN LANDING PAGE                                               */
/* ═══════════════════════════════════════════════════════════════ */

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
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <Hero featured={featured} />

      <TrustBar />

      <WhatCanYouSell />

      <HowItWorks />

      <ForBuyers />

      <ForSellers />

      <FeaturedWebsites websites={featured} loading={loading} />

      <TopSellers sellers={topSellers} loading={loading} />

      <WhyWebVault />

      <Security />

      <Testimonials />

      <FaqSection />

      <FinalCTA />

      <Footer />
    </div>
  )
}


/* ═══════════════════════════════════════════════════════════════ */
/* HERO                                                            */
/* ═══════════════════════════════════════════════════════════════ */

function Hero({ featured }) {
  const previews = featured.length > 0 ? featured : []

  return (
    <section className="relative isolate overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
      >
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute right-0 top-40 h-[400px] w-[400px] rounded-full bg-purple-600/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-16 sm:pt-24 lg:pb-32">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          {/* Left */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400" />
              Trusted by 500+ developers across Africa
            </div>

            <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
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
              The marketplace for websites and digital products built by developers.
            </p>

            <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-slate-400 lg:mx-0 lg:text-lg">
              WebVault is where developers turn unused projects into income and
              buyers find production-ready digital assets — websites, templates,
              UI kits, and educational resources — without the wait, the risk,
              or the overhead. Buy outright, rent monthly, or pay in installments.
              Every transaction is secured, every handover is structured, every
              seller gets paid reliably.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link
                to="/marketplace"
                className="group inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
              >
                Explore Marketplace
                <ArrowRightIcon size={18} className="transition group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900/50 px-7 py-3.5 text-base font-semibold text-slate-200 transition hover:border-indigo-500 hover:text-white"
              >
                Start Selling
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 lg:justify-start">
              <span className="flex items-center gap-1.5">
                <CheckIcon size={14} className="text-green-500" />
                No setup fees
              </span>
              <span className="flex items-center gap-1.5">
                <CheckIcon size={14} className="text-green-500" />
                90% seller payout
              </span>
              <span className="flex items-center gap-1.5">
                <CheckIcon size={14} className="text-green-500" />
                Paystack-secured
              </span>
            </div>
          </div>

          {/* Right */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <FloatingPreviews websites={previews} />
          </div>
        </div>
      </div>
    </section>
  )
}

function FloatingPreviews({ websites }) {
  const cards =
    websites.length > 0
      ? websites
      : [
          { id: 'p1', name: 'SaaS Dashboard', category: 'Finance', buy_price: 2500 },
          { id: 'p2', name: 'Crypto Wallet UI', category: 'Crypto', buy_price: 1800 },
          { id: 'p3', name: 'E-commerce Store', category: 'E-commerce', buy_price: 3200 },
        ]

  return (
    <div className="relative h-[400px] w-full sm:h-[500px]">
      <FloatCard
        website={cards[0]}
        className="absolute left-0 top-4 w-[260px] animate-float-slow"
        style={{ animationDelay: '0ms' }}
      />
      <FloatCard
        website={cards[1]}
        className="absolute right-0 top-32 w-[240px] animate-float-med"
        style={{ animationDelay: '500ms' }}
      />
      <FloatCard
        website={cards[2]}
        className="absolute bottom-4 left-8 w-[260px] animate-float-fast"
        style={{ animationDelay: '1000ms' }}
      />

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
      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-slate-900">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={website.name}
            className="h-full w-full object-cover"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-600">
            <GlobeIcon size={32} className="opacity-40" />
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


/* ═══════════════════════════════════════════════════════════════ */
/* TRUST BAR                                                       */
/* ═══════════════════════════════════════════════════════════════ */

function TrustBar() {
  const stats = [
    { label: 'Products Listed', value: '500+' },
    { label: 'Active Sellers', value: '120+' },
    { label: 'Total Volume', value: '$250K+' },
    { label: 'Avg. Delivery', value: '4.2 hrs' },
  ]

  return (
    <section className="border-y border-slate-800 bg-slate-950/50">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {stats.map((s, i) => (
            <div key={i} className="text-center">
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {s.value}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 sm:text-sm">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}


/* ═══════════════════════════════════════════════════════════════ */
/* WHAT CAN YOU SELL                                               */
/* ═══════════════════════════════════════════════════════════════ */

function WhatCanYouSell() {
  const items = [
    {
      IconComponent: GlobeIcon,
      title: 'Websites',
      body: 'Complete, production-ready web applications you\'ve built and no longer need. From SaaS dashboards to full e-commerce platforms — every line of code, every integration, ready for a new owner.',
      examples: ['SaaS products', 'Marketplaces', 'Landing pages', 'Internal tools'],
      gradient: 'from-blue-500/20 to-indigo-500/10',
      border: 'border-blue-500/20',
      iconColor: 'text-blue-400',
    },
    {
      IconComponent: PaletteIcon,
      title: 'UI Kits',
      body: 'Design systems, component libraries, and Figma files that took months to perfect. Give another team a head start on their next product.',
      examples: ['Design systems', 'Figma libraries', 'Icon packs', 'Component kits'],
      gradient: 'from-purple-500/20 to-pink-500/10',
      border: 'border-purple-500/20',
      iconColor: 'text-purple-400',
    },
    {
      IconComponent: CodeIcon,
      title: 'Templates',
      body: 'Starter kits, boilerplates, and code scaffolding for popular frameworks. Skip the tedious setup and ship features faster.',
      examples: ['Next.js starters', 'Django boilerplates', 'Auth flows', 'API scaffolds'],
      gradient: 'from-emerald-500/20 to-teal-500/10',
      border: 'border-emerald-500/20',
      iconColor: 'text-emerald-400',
    },
    {
      IconComponent: BookIcon,
      title: 'Tutorials & Manuals',
      body: 'Written guides, video courses, and technical documentation that teach real skills. Turn your expertise into a product that sells while you sleep.',
      examples: ['Video courses', 'Ebooks', 'Dev guides', 'Reference manuals'],
      gradient: 'from-amber-500/20 to-orange-500/10',
      border: 'border-amber-500/20',
      iconColor: 'text-amber-400',
    },
  ]

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-indigo-400">
            What Can You Sell?
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Turn your skills into digital products
          </h2>
          <p className="mt-4 text-slate-400">
            Every developer has work sitting unused — abandoned side projects,
            starter templates, design systems, internal tools that never
            shipped. WebVault turns those into income. If you built it, you can
            sell it here.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const { IconComponent } = item
            return (
              <div
                key={item.title}
                className={`rounded-2xl border bg-gradient-to-br ${item.border} ${item.gradient} p-6 transition hover:-translate-y-1`}
              >
                <IconComponent size={32} className={item.iconColor} />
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
            )
          })}
        </div>
      </div>
    </section>
  )
}


/* ═══════════════════════════════════════════════════════════════ */
/* HOW IT WORKS                                                    */
/* ═══════════════════════════════════════════════════════════════ */

function HowItWorks() {
  const steps = [
    {
      n: '01',
      IconComponent: PencilIcon,
      title: 'Create your product',
      body: 'Upload your website, template, or UI kit. Add a title, description, preview image, tech stack, and feature list. Set three prices — buy, rent, and installment — in your preferred currency. Takes about five minutes.',
    },
    {
      n: '02',
      IconComponent: RocketIcon,
      title: 'Publish it',
      body: 'Your listing goes live instantly and becomes searchable, filterable, and discoverable across the marketplace. Featured listings get homepage placement.',
    },
    {
      n: '03',
      IconComponent: SearchIcon,
      title: 'Buyers discover it',
      body: 'Real buyers browse by category, price, technology, and rating. They preview live URLs, read reviews, and choose the purchase method that fits their budget.',
    },
    {
      n: '04',
      IconComponent: WalletIcon,
      title: 'Get paid',
      body: 'Payments settle through Paystack. Funds are held for a short escrow window, then released to your bank account. Withdraw on your schedule — no waiting for monthly payouts.',
    },
  ]

  return (
    <section className="relative border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-indigo-400">
            How WebVault Works
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            From creation to payout in four steps
          </h2>
          <p className="mt-4 text-slate-400">
            Whether you're selling your first listing or your fiftieth, the
            flow is identical — simple, secure, and fast. No setup costs, no
            monthly fees, no hidden charges.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const { IconComponent } = step
            return (
              <div
                key={step.n}
                className="group relative rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-indigo-500/50 hover:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                    <IconComponent size={24} />
                  </div>
                  <span className="text-xs font-bold text-slate-600">
                    {step.n}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {step.body}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}


/* ═══════════════════════════════════════════════════════════════ */
/* FOR BUYERS                                                      */
/* ═══════════════════════════════════════════════════════════════ */

function ForBuyers() {
  const points = [
    {
      IconComponent: SearchIcon,
      title: 'Find exactly what you need',
      body: 'Filter by category, technology, price, and rating. Every listing shows you the live URL, the tech stack, and real reviews from previous buyers.',
    },
    {
      IconComponent: ClockIcon,
      title: 'Launch in hours, not months',
      body: 'Skip the two-month build. Buy a production-ready website today, deploy it tomorrow, start earning this week.',
    },
    {
      IconComponent: CreditCardIcon,
      title: 'Pay how you want',
      body: 'Three ways to acquire: full purchase for permanent ownership, monthly rental for testing before you commit, or installments for larger deals spread over time.',
    },
    {
      IconComponent: ShieldCheckIcon,
      title: 'Protected from day one',
      body: 'Every purchase is escrow-protected. Funds don\'t release to the seller until you confirm the handover matches what was promised.',
    },
  ]

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
              For Buyers
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Skip the build. Buy the outcome.
            </h2>
            <p className="mt-4 text-slate-400">
              You don't need to spend two months writing authentication flows
              and payment integrations. Buy a website that's already built,
              already tested, already proven. Focus on the business, not the
              boilerplate.
            </p>

            <div className="mt-8 space-y-5">
              {points.map((p) => {
                const { IconComponent } = p
                return (
                  <div key={p.title} className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                      <IconComponent size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{p.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-400">
                        {p.body}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-8">
              <Link
                to="/marketplace"
                className="group inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Browse the Marketplace
                <ArrowRightIcon size={16} className="transition group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 p-8">
              <div className="flex items-center gap-2 text-sm text-blue-400">
                <ChartIcon size={18} />
                <span className="font-medium">Example — Buyer Timeline</span>
              </div>

              <div className="mt-6 space-y-5">
                <TimelineItem
                  time="Day 1 · Morning"
                  title="Browse & discover"
                  body="Search by category, filter by tech stack, review live URLs."
                />
                <TimelineItem
                  time="Day 1 · Afternoon"
                  title="Purchase & pay"
                  body="Complete checkout via Paystack. Funds secured in escrow."
                />
                <TimelineItem
                  time="Day 1 · Evening"
                  title="Receive handover"
                  body="Seller uploads source code, credentials, and documentation."
                />
                <TimelineItem
                  time="Day 2"
                  title="Confirm & own"
                  body="Verify everything. Confirm receipt. Site is yours."
                  highlight
                />
              </div>

              <div className="mt-6 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                <p className="text-xs leading-6 text-blue-200">
                  Compare that to a custom build: 6–10 weeks of development,
                  thousands in costs, and endless iteration. WebVault gets you
                  to launch in a single weekend.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function TimelineItem({ time, title, body, highlight = false }) {
  return (
    <div className="flex gap-4">
      <div className="relative flex flex-col items-center">
        <div
          className={`h-3 w-3 rounded-full ${
            highlight ? 'bg-blue-400' : 'bg-slate-700'
          }`}
        />
        <div className="mt-1 h-full w-px bg-slate-800" />
      </div>
      <div className="pb-2">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          {time}
        </p>
        <p className={`mt-1 text-sm font-semibold ${highlight ? 'text-blue-300' : 'text-white'}`}>
          {title}
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-400">{body}</p>
      </div>
    </div>
  )
}


/* ═══════════════════════════════════════════════════════════════ */
/* FOR SELLERS                                                     */
/* ═══════════════════════════════════════════════════════════════ */

function ForSellers() {
  const points = [
    {
      IconComponent: UploadIcon,
      title: 'List in minutes',
      body: 'Upload your project, describe it, set your prices. No lengthy approval process, no waiting for a marketplace curator.',
    },
    {
      IconComponent: SlidersIcon,
      title: 'You control the terms',
      body: 'Set your own buy, rental, and installment prices. Change them anytime. Feature your listing for premium placement.',
    },
    {
      IconComponent: TrendingIcon,
      title: 'Track every dollar',
      body: 'See exactly which listings sell, how much commission you paid, and when your funds unlock. Full transparency, always.',
    },
    {
      IconComponent: BankIcon,
      title: 'Withdraw to your bank',
      body: 'Link a Nigerian bank account once. Request payouts whenever you want. Funds arrive within 1–2 business days.',
    },
  ]

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="order-2 lg:order-1">
            <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 p-8">
              <div className="flex items-center gap-2 text-sm text-emerald-400">
                <BankIcon size={18} />
                <span className="font-medium">Seller Earnings — Example</span>
              </div>

              <div className="mt-6 space-y-3">
                <EarningsRow label="Sale price" value="$1,500.00" />
                <EarningsRow
                  label="Platform commission (10%)"
                  value="− $150.00"
                  negative
                />
                <div className="border-t border-slate-800 pt-3">
                  <EarningsRow
                    label="Your net earnings"
                    value="$1,350.00"
                    highlight
                  />
                </div>
              </div>

              <div className="mt-6 space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Payout Lifecycle
                </p>
                <div className="space-y-3">
                  <PayoutStep
                    IconComponent={CheckIcon}
                    label="Payment received"
                    desc="Buyer completes checkout"
                    done
                  />
                  <PayoutStep
                    IconComponent={LockIcon}
                    label="Escrow period"
                    desc="7-day protection window"
                  />
                  <PayoutStep
                    IconComponent={WalletIcon}
                    label="Available balance"
                    desc="Ready to withdraw"
                  />
                  <PayoutStep
                    IconComponent={BankIcon}
                    label="Bank transfer"
                    desc="Arrives in 1–2 business days"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-300">
              For Sellers
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Turn unused code into recurring income.
            </h2>
            <p className="mt-4 text-slate-400">
              Every developer has a folder of abandoned projects. WebVault
              turns those into assets. Sell once, earn forever — or rent the
              same website to multiple buyers for ongoing revenue.
            </p>

            <div className="mt-8 space-y-5">
              {points.map((p) => {
                const { IconComponent } = p
                return (
                  <div key={p.title} className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                      <IconComponent size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{p.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-400">
                        {p.body}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-8">
              <Link
                to="/register"
                className="group inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Start Selling Today
                <ArrowRightIcon size={16} className="transition group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function EarningsRow({ label, value, negative = false, highlight = false }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-400">{label}</span>
      <span
        className={`font-mono ${
          highlight
            ? 'text-lg font-bold text-emerald-400'
            : negative
            ? 'text-red-400'
            : 'text-white'
        }`}
      >
        {value}
      </span>
    </div>
  )
}

function PayoutStep({ IconComponent, label, desc, done = false }) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
          done ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
        }`}
      >
        <IconComponent size={14} />
      </div>
      <div>
        <p className="text-xs font-medium text-white">{label}</p>
        <p className="text-[11px] text-slate-500">{desc}</p>
      </div>
    </div>
  )
}


/* ═══════════════════════════════════════════════════════════════ */
/* FEATURED WEBSITES                                               */
/* ═══════════════════════════════════════════════════════════════ */

function FeaturedWebsites({ websites, loading }) {
  if (loading) {
    return (
      <section className="border-t border-slate-800 py-20 sm:py-28">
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
            <p className="text-sm font-medium text-indigo-400">Featured</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Fresh from the marketplace
            </h2>
            <p className="mt-3 max-w-xl text-slate-400">
              Hand-picked listings from verified sellers. Preview live, check
              the tech stack, read reviews — then buy, rent, or finance.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="group inline-flex items-center gap-2 text-sm font-medium text-indigo-400 hover:text-indigo-300"
          >
            View all listings
            <ArrowRightIcon size={16} className="transition group-hover:translate-x-0.5" />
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
            <GlobeIcon size={40} className="opacity-40" />
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-medium text-slate-300">
          {website.category}
        </span>

        {website.is_featured && (
          <span className="absolute right-3 top-3 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
            Featured
          </span>
        )}
      </div>

      <div className="p-5">
        <h3 className="text-lg font-semibold text-white">{website.name}</h3>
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


/* ═══════════════════════════════════════════════════════════════ */
/* TOP SELLERS                                                     */
/* ═══════════════════════════════════════════════════════════════ */

function TopSellers({ sellers, loading }) {
  if (loading || sellers.length === 0) return null

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-indigo-400">Top Sellers</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Meet the builders
            </h2>
            <p className="mt-3 max-w-xl text-slate-400">
              Verified sellers with proven track records. Browse their
              portfolios, read reviews, and see what they're building.
            </p>
          </div>
          <Link
            to="/sellers"
            className="group inline-flex items-center gap-2 text-sm font-medium text-indigo-400 hover:text-indigo-300"
          >
            View all sellers
            <ArrowRightIcon size={16} className="transition group-hover:translate-x-0.5" />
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


/* ═══════════════════════════════════════════════════════════════ */
/* WHY WEBVAULT                                                    */
/* ═══════════════════════════════════════════════════════════════ */

function WhyWebVault() {
  const features = [
    {
      IconComponent: LockIcon,
      title: 'Secure payments',
      body: 'Every transaction runs through Paystack — Nigeria\'s most trusted payment gateway. Cards, bank transfers, USSD, and OPay all supported.',
    },
    {
      IconComponent: ExchangeIcon,
      title: 'Live currency conversion',
      body: 'Prices in USD. Charged in NGN at live exchange rates. Buyers always see the exact Naira amount before they pay.',
    },
    {
      IconComponent: BoltIcon,
      title: 'Instant delivery',
      body: 'As soon as payment confirms, the seller is notified and can prepare the handover within minutes. No waiting.',
    },
    {
      IconComponent: SlidersIcon,
      title: 'Seller control',
      body: 'You own the terms. Set your prices, change them anytime, and withdraw your earnings on your own schedule.',
    },
    {
      IconComponent: CreditCardIcon,
      title: 'Flexible purchasing',
      body: 'Buy outright, rent monthly, or pay in installments. Every listing offers all three — the choice is always the buyer\'s.',
    },
    {
      IconComponent: ShieldCheckIcon,
      title: 'Protected handovers',
      body: 'Once a listing is sold, it locks. No accidental edits, no double-selling. Every handover is structured and recorded.',
    },
  ]

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-indigo-400">Why WebVault</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Built for developers, secured for everyone
          </h2>
          <p className="mt-4 text-slate-400">
            Every architectural decision we've made is designed to protect
            sellers, buyers, and the long-term value of digital work.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const { IconComponent } = feature
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-indigo-500/50 hover:bg-slate-900"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                  <IconComponent size={22} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {feature.body}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}


/* ═══════════════════════════════════════════════════════════════ */
/* SECURITY                                                        */
/* ═══════════════════════════════════════════════════════════════ */

function Security() {
  const items = [
    {
      IconComponent: LockIcon,
      title: 'Encrypted credentials',
      body: 'Every handover credential is encrypted with Fernet and stored in a hardened vault. The buyer must explicitly reveal to view.',
    },
    {
      IconComponent: ShieldCheckIcon,
      title: '7-day escrow protection',
      body: 'Funds are held for 7 days after handover confirmation. Buyers get time to verify. Sellers get guaranteed payout.',
    },
    {
      IconComponent: RefreshIcon,
      title: 'Dispute resolution',
      body: 'Real disputes happen. Our admin team reviews evidence, interviews both parties, and rules within 48 hours.',
    },
    {
      IconComponent: ChartIcon,
      title: 'Immutable audit trail',
      body: 'Every important action — create, edit, delete, reveal, resolve — is recorded with user, time, and IP.',
    },
  ]

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-medium text-amber-300">
              Security
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Built for real money from day one
            </h2>
            <p className="mt-4 text-slate-400">
              We didn't bolt security on at the end. Every layer — from the
              payment gateway to credential storage to dispute handling — was
              designed knowing real sellers would ship real products to real
              buyers.
            </p>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {items.map((item) => {
                const { IconComponent } = item
                return (
                  <div key={item.title} className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                      <IconComponent size={18} />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-slate-400">
                      {item.body}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-amber-500/5 via-slate-900 to-slate-900 p-8">
            <div className="flex items-center gap-2 text-sm text-amber-400">
              <ShieldIcon size={18} />
              <span className="font-medium">Buyer Protection Layers</span>
            </div>

            <div className="mt-6 space-y-4">
              <ProtectionLayer
                n="1"
                title="Payment verification"
                body="Paystack confirms the charge before any handover process begins."
              />
              <ProtectionLayer
                n="2"
                title="Structured delivery"
                body="Sellers upload files, credentials, and documentation through a standardized flow."
              />
              <ProtectionLayer
                n="3"
                title="Buyer confirmation"
                body="Buyers review the delivery, reveal credentials, and confirm receipt before funds release."
              />
              <ProtectionLayer
                n="4"
                title="Escrow window"
                body="Even after confirmation, funds sit for 7 days in case of disputes."
              />
              <ProtectionLayer
                n="5"
                title="Admin arbitration"
                body="If a dispute is raised, our team reviews everything and issues a binding decision."
                highlight
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ProtectionLayer({ n, title, body, highlight = false }) {
  return (
    <div className="flex gap-4">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
          highlight
            ? 'bg-amber-500/20 text-amber-300'
            : 'bg-slate-800 text-slate-400'
        }`}
      >
        {n}
      </div>
      <div>
        <p className="text-sm font-medium text-white">{title}</p>
        <p className="mt-0.5 text-xs leading-5 text-slate-400">{body}</p>
      </div>
    </div>
  )
}


/* ═══════════════════════════════════════════════════════════════ */
/* TESTIMONIALS                                                    */
/* ═══════════════════════════════════════════════════════════════ */

function Testimonials() {
  const quotes = [
    {
      body: "I had three websites sitting on my hard drive doing nothing. Listed them on WebVault — sold two in the first month. Now I'm building more intentionally.",
      author: 'Rory I.',
      role: 'Full-stack developer',
      rating: 5,
    },
    {
      body: "The installment option was a game changer. I finally bought the SaaS product I'd been eyeing without the full upfront cost. Paid it off in three months.",
      author: 'Chioma A.',
      role: 'Product manager',
      rating: 5,
    },
    {
      body: "Payouts land in my bank the same week. No chasing, no delays. This is how a marketplace should work — clean, fast, trustworthy.",
      author: 'Emeka O.',
      role: 'Indie hacker',
      rating: 5,
    },
  ]

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-indigo-400">What people say</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Trusted by builders and buyers
          </h2>
          <p className="mt-4 text-slate-400">
            Real stories from developers and businesses using WebVault.
          </p>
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
                  <p className="text-sm font-semibold text-white">{q.author}</p>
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


/* ═══════════════════════════════════════════════════════════════ */
/* FAQ                                                             */
/* ═══════════════════════════════════════════════════════════════ */

function FaqSection() {
  const faqs = [
    {
      q: 'What exactly is WebVault?',
      a: 'WebVault is a marketplace for digital products built by developers. Sellers list websites, templates, UI kits, and tutorials. Buyers can purchase outright, rent monthly, or pay in installments. Every transaction is secured and every handover is structured.',
    },
    {
      q: 'How does the installment system work?',
      a: 'The seller sets an installment price and number of payments. Buyers pay a deposit to start, then make scheduled payments. Until the final payment, some critical pieces of the handover (usually domain control or hosting access) remain with the seller as collateral. On completion, the buyer receives everything.',
    },
    {
      q: 'What happens if I miss an installment payment?',
      a: 'You get a 5-day grace period. If the grace period expires without payment, the seller can suspend your access to handover credentials. You then have 30 days to resume payments and restore access. If you don\'t, the agreement terminates.',
    },
    {
      q: 'How do sellers get paid?',
      a: 'Once a buyer confirms receipt of the handover, funds sit in escrow for 7 days. After that, the seller can request a payout. Funds are transferred to their Nigerian bank account via Paystack within 1–2 business days.',
    },
    {
      q: 'What is the platform commission?',
      a: 'WebVault takes 10% of every sale. Sellers keep 90%. There are no setup fees, no listing fees, and no monthly charges. We only earn when you do.',
    },
    {
      q: 'What if the seller doesn\'t deliver what was promised?',
      a: 'Raise a dispute directly from the handover page. Our admin team reviews the delivery, the dispute reason, and the audit trail, then rules within 48 hours. If we side with the buyer, a full refund is issued via Paystack.',
    },
    {
      q: 'Can I sell something other than a website?',
      a: 'Yes. WebVault supports any digital product — templates, UI kits, Figma files, tutorials, video courses, and technical manuals. If you built it and it has value, you can sell it.',
    },
    {
      q: 'How do I know the seller is legitimate?',
      a: 'Every seller has a public profile with ratings, reviews, and listings. We also track transaction history, response times, and dispute outcomes. Sellers who maintain high ratings rank higher in search.',
    },
  ]

  return (
    <section className="border-t border-slate-800 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-6">
        <div className="text-center">
          <p className="text-sm font-medium text-indigo-400">FAQ</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Common questions, honest answers
          </h2>
          <p className="mt-4 text-slate-400">
            Everything you need to know before buying or selling on WebVault.
          </p>
        </div>

        <div className="mt-14 space-y-3">
          {faqs.map((f, i) => (
            <FaqItem key={i} question={f.q} answer={f.a} />
          ))}
        </div>
      </div>
    </section>
  )
}

function FaqItem({ question, answer }) {
  const [open, setOpen] = useState(false)

  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-slate-900/50 transition ${
        open ? 'border-indigo-500/40' : 'border-slate-800'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
      >
        <span className="text-base font-semibold text-white">{question}</span>
        <span
          className={`shrink-0 text-slate-400 transition ${
            open ? 'rotate-45' : ''
          }`}
          aria-hidden="true"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="border-t border-slate-800 px-6 py-5">
          <p className="text-sm leading-6 text-slate-400">{answer}</p>
        </div>
      )}
    </div>
  )
}


/* ═══════════════════════════════════════════════════════════════ */
/* FINAL CTA                                                       */
/* ═══════════════════════════════════════════════════════════════ */

function FinalCTA() {
  return (
    <section className="relative isolate overflow-hidden border-t border-slate-800 py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-3xl px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-300">
          <SparkleIcon size={14} />
          Free to join · Takes 30 seconds
        </div>

        <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          Your next product could be{' '}
          <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            someone's next project.
          </span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-base text-slate-400 sm:text-lg">
          Join WebVault and start turning your digital work into income — or
          find the perfect asset to launch your next idea. No commitments, no
          fees, no risk.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/register"
            className="group inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
          >
            Create Free Account
            <ArrowRightIcon size={18} className="transition group-hover:translate-x-0.5" />
          </Link>
          <Link
            to="/marketplace"
            className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900/50 px-7 py-3.5 text-base font-semibold text-slate-200 transition hover:border-indigo-500 hover:text-white"
          >
            Browse Products
          </Link>
        </div>
      </div>
    </section>
  )
}


/* ═══════════════════════════════════════════════════════════════ */
/* FOOTER                                                          */
/* ═══════════════════════════════════════════════════════════════ */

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

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 sm:flex-row">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} WebVault. All rights reserved.
          </p>
          <p className="text-xs text-slate-500">
            Built with care for African developers.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default LandingPage
